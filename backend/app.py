from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from rembg import remove, new_session
from PIL import Image
import io
import base64
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Initialize rembg session
session = new_session(model_name="isnet-general-use")

# ------------------------------
# GRADIENT BACKGROUND FUNCTIONS
# ------------------------------

def vertical_gradient(size, color1, color2):
    """Top → Bottom Gradient"""
    width, height = size
    base = Image.new('RGB', size, color1)
    top = Image.new('RGB', size, color2)
    mask = Image.new('L', size)
    mask_data = []
    for y in range(height):
        mask_data.extend([int(255 * (y / height))] * width)
    mask.putdata(mask_data)
    base.paste(top, (0, 0), mask)
    return base


def horizontal_gradient(size, color1, color2):
    """Left → Right Gradient"""
    width, height = size
    base = Image.new('RGB', size, color1)
    top = Image.new('RGB', size, color2)
    mask = Image.new('L', size)
    mask_data = []
    for x in range(width):
        mask_data.extend([int(255 * (x / width))] * height)
    mask.putdata(mask_data)
    base.paste(top, (0, 0), mask)
    return base


def radial_gradient(size, inner_color, outer_color):
    """Center → Outside Gradient"""
    width, height = size
    center_x = width / 2
    center_y = height / 2
    max_dist = (center_x**2 + center_y**2) ** 0.5

    gradient = Image.new("RGB", size)
    pix = gradient.load()

    for y in range(height):
        for x in range(width):
            dist = ((x - center_x)**2 + (y - center_y)**2) ** 0.5
            ratio = dist / max_dist
            r = int(inner_color[0] * (1 - ratio) + outer_color[0] * ratio)
            g = int(inner_color[1] * (1 - ratio) + outer_color[1] * ratio)
            b = int(inner_color[2] * (1 - ratio) + outer_color[2] * ratio)
            pix[x, y] = (r, g, b)

    return gradient


def hex_to_rgb(hex_color):
    """Convert hex color to RGB tuple"""
    hex_color = hex_color.lstrip('#')
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


def parse_gradient(gradient_str):
    """Parse CSS gradient string to extract colors"""
    import re
    colors = re.findall(r'#[0-9a-fA-F]{6}', gradient_str)
    if len(colors) >= 2:
        return hex_to_rgb(colors[0]), hex_to_rgb(colors[1])
    return (255, 255, 255), (200, 200, 255)  # default



        
def apply_background(cutout, bg_type, bg_value):
    if bg_type == 'transparent':
        return cutout
    elif bg_type == 'color':
        # Solid color background
        color = hex_to_rgb(bg_value) if bg_value else (255, 255, 255)
        bg = Image.new('RGB', cutout.size, color)
        return Image.alpha_composite(bg.convert("RGBA"), cutout)
    elif bg_type == 'gradient':
        # Gradient background
        color1, color2 = parse_gradient(bg_value)
        bg = radial_gradient(cutout.size, color1, color2)
        return Image.alpha_composite(bg.convert("RGBA"), cutout)
    elif bg_type == 'image':
        # Custom image background (base64)
        if bg_value:
            try:
                bg_data = base64.b64decode(bg_value.split(',')[1])
                bg = Image.open(io.BytesIO(bg_data)).convert("RGB")
                bg = bg.resize(cutout.size)
                return Image.alpha_composite(bg.convert("RGBA"), cutout)
            except:
                return cutout
        else:
            return cutout
    else:
        return cutout

@app.route('/api/remove-background', methods=['POST'])
def remove_background_endpoint():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        bg_type = request.form.get('bgType', 'transparent')
        bg_value = request.form.get('bgValue', '')
        
        img = Image.open(file.stream).convert("RGBA")
        
        # Remove background
        cutout = remove(img, session=session)
        
        # Apply background
        final = apply_background(cutout, bg_type, bg_value)
        
        # Convert to bytes
        img_io = io.BytesIO()
        if bg_type == 'transparent':
            final.save(img_io, 'PNG', quality=100)
        else:
            final.convert('RGB').save(img_io, 'JPEG', quality=100)
        img_io.seek(0)
        
        return send_file(
            img_io,
            mimetype='image/png' if bg_type == 'transparent' else 'image/jpeg',
            as_attachment=False
        )
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/apply-background', methods=['POST'])
def apply_background_endpoint():
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image provided'}), 400
        
        file = request.files['image']
        bg_type = request.form.get('bgType', 'transparent')
        bg_value = request.form.get('bgValue', '')
        
        # Open the transparent image
        cutout = Image.open(file.stream).convert("RGBA")
        
        # Apply background
        final = apply_background(cutout, bg_type, bg_value)
        
        # Convert to bytes
        img_io = io.BytesIO()
        if bg_type == 'transparent':
            final.save(img_io, 'PNG', quality=100)
        else:
            final.convert('RGB').save(img_io, 'JPEG', quality=100)
        img_io.seek(0)
        
        return send_file(
            img_io,
            mimetype='image/png' if bg_type == 'transparent' else 'image/jpeg',
            as_attachment=False
        )
        
    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
