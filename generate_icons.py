# Generate tab bar icons for mini-program
from PIL import Image, ImageDraw

SIZE = 81  # standard tabBar icon size

# Colors
GRAY = "#999999"
ORANGE = "#ff6700"

def draw_home_icon(draw, color, filled=False):
    """Draw a simple home icon"""
    cx, cy = SIZE // 2, SIZE // 2
    if filled:
        # Filled home: solid house shape
        # Roof
        draw.polygon([(15, 40), (cx, 15), (66, 40)], fill=color)
        # Body
        draw.rectangle([(22, 40), (60, 65)], fill=color)
        # Door
        draw.rectangle([(35, 50), (46, 65)], fill="#fff" if color == ORANGE else "#333")
    else:
        # Outline home
        # Roof
        draw.line([(15, 40), (cx, 15)], fill=color, width=3)
        draw.line([(cx, 15), (66, 40)], fill=color, width=3)
        # Walls
        draw.rectangle([(22, 40), (60, 65)], outline=color, width=3)
        # Door
        draw.rectangle([(35, 50), (46, 65)], outline=color, width=3)

def draw_category_icon(draw, color, filled=False):
    """Draw a grid/category icon"""
    cx, cy = SIZE // 2, SIZE // 2
    box_size = 16
    gap = 6
    start_x = cx - box_size - gap // 2
    start_y = cy - box_size - gap // 2
    
    positions = [
        (start_x, start_y),
        (start_x + box_size + gap, start_y),
        (start_x, start_y + box_size + gap),
        (start_x + box_size + gap, start_y + box_size + gap),
    ]
    
    for x, y in positions:
        if filled:
            draw.rounded_rectangle([(x, y), (x + box_size, y + box_size)], radius=3, fill=color)
        else:
            draw.rounded_rectangle([(x, y), (x + box_size, y + box_size)], radius=3, outline=color, width=3)

def draw_profile_icon(draw, color, filled=False):
    """Draw a person/profile icon"""
    cx, cy = SIZE // 2, SIZE // 2
    if filled:
        # Head
        draw.ellipse([(28, 18), (52, 42)], fill=color)
        # Body
        draw.arc([(18, 38), (62, 70)], 180, 360, fill=color, width=0)
        # Fill the body arc area
        draw.pieslice([(18, 38), (62, 70)], 180, 360, fill=color)
    else:
        # Head
        draw.ellipse([(28, 18), (52, 42)], outline=color, width=3)
        # Body (shoulders arc)
        draw.arc([(18, 38), (62, 70)], 180, 360, fill=color, width=3)

def create_icon(filename, icon_func, filled=False):
    """Create and save an icon"""
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    color = ORANGE if filled else GRAY
    icon_func(draw, color, filled)
    img.save(filename, 'PNG')
    print(f'Created: {filename}')

# Generate all icons
img_dir = 'd:/TEXT/news/images/'

# Home icons
create_icon(img_dir + 'tab_home.png', draw_home_icon, filled=False)
create_icon(img_dir + 'tab_home_active.png', draw_home_icon, filled=True)

# Category icons
create_icon(img_dir + 'tab_category.png', draw_category_icon, filled=False)
create_icon(img_dir + 'tab_category_active.png', draw_category_icon, filled=True)

# Profile icons
create_icon(img_dir + 'tab_profile.png', draw_profile_icon, filled=False)
create_icon(img_dir + 'tab_profile_active.png', draw_profile_icon, filled=True)

print('All icons generated successfully!')
