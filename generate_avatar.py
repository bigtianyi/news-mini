from PIL import Image, ImageDraw

SIZE = 100

def draw_user_avatar(draw, bg_color, icon_color):
    """Draw a simple user avatar icon"""
    cx, cy = SIZE // 2, SIZE // 2
    # Circle background
    draw.ellipse([(2, 2), (SIZE-2, SIZE-2)], fill=bg_color)
    # Head
    draw.ellipse([(30, 18), (70, 48)], fill=icon_color)
    # Body
    draw.pieslice([(15, 42), (85, 88)], 180, 360, fill=icon_color)

img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)
draw_user_avatar(draw, '#FFE0B2', '#5D4037')
img.save('d:/TEXT/news/images/icon_avatar.png', 'PNG')
print('Created: d:/TEXT/news/images/icon_avatar.png')
