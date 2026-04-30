# Generate like icon (heart)
from PIL import Image, ImageDraw

SIZE = 48

def draw_heart_icon(draw, color):
    """Draw a heart icon"""
    cx, cy = SIZE // 2, SIZE // 2 + 4
    # Draw heart shape using arcs
    draw.arc([(4, 12), (28, 36)], 180, 360, fill=color, width=0)
    draw.arc([(20, 12), (44, 36)], 180, 360, fill=color, width=0)
    # Fill the heart shape
    draw.pieslice([(4, 12), (28, 36)], 180, 360, fill=color)
    draw.pieslice([(20, 12), (44, 36)], 180, 360, fill=color)
    # Bottom triangle
    draw.polygon([(4, 24), (24, 44), (44, 24)], fill=color)

def create_icon(filename, draw_func, color="#ff4444"):
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw_func(draw, color)
    img.save(filename, 'PNG')
    print(f'Created: {filename}')

img_dir = 'd:/TEXT/news/images/'
create_icon(img_dir + 'icon_like.png', draw_heart_icon, '#ff4444')
print('Done!')
