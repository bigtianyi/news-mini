# Generate profile page icons
from PIL import Image, ImageDraw
import math

SIZE = 48

def draw_collection_icon(draw, color):
    """收藏 - 星形"""
    cx, cy = SIZE // 2, SIZE // 2
    r, r_in = 18, 8
    points = []
    for i in range(5):
        angle_outer = i * 72 - 90
        angle_inner = angle_outer + 36
        x1 = cx + r * math.cos(math.radians(angle_outer))
        y1 = cy + r * math.sin(math.radians(angle_outer))
        x2 = cx + r_in * math.cos(math.radians(angle_inner))
        y2 = cy + r_in * math.sin(math.radians(angle_inner))
        points.extend([(x1, y1), (x2, y2)])
    draw.polygon(points, fill=color)

def draw_comment_icon(draw, color):
    """评论 - 气泡"""
    cx, cy = SIZE // 2, SIZE // 2
    draw.rounded_rectangle([(6, 12), (42, 36)], radius=6, outline=color, width=3)
    draw.polygon([(14, 36), (22, 44), (22, 36)], fill=color)
    draw.line([(12, 20), (24, 20)], fill=color, width=2)
    draw.line([(12, 26), (34, 26)], fill=color, width=2)

def draw_notification_icon(draw, color):
    """消息通知 - 铃铛"""
    cx, cy = SIZE // 2, SIZE // 2
    draw.polygon([(24, 8), (12, 34), (36, 34)], fill=color)
    draw.rectangle([(10, 34), (38, 38)], fill=color)
    draw.ellipse([(20, 6), (28, 12)], fill=color)

def draw_settings_icon(draw, color):
    """设置 - 齿轮"""
    cx, cy = SIZE // 2, SIZE // 2
    for i in range(8):
        angle = i * 45
        x1 = cx + 14 * math.cos(math.radians(angle))
        y1 = cy + 14 * math.sin(math.radians(angle))
        x2 = cx + 20 * math.cos(math.radians(angle))
        y2 = cy + 20 * math.sin(math.radians(angle))
        draw.line([(x1, y1), (x2, y2)], fill=color, width=4)
    draw.ellipse([(16, 16), (32, 32)], outline=color, width=4)
    draw.ellipse([(20, 20), (28, 28)], fill=color)

def draw_help_icon(draw, color):
    """帮助 - 问号"""
    cx, cy = SIZE // 2, SIZE // 2
    draw.arc([(14, 10), (34, 26)], 0, 270, fill=color, width=4)
    draw.line([(24, 26), (24, 30)], fill=color, width=4)
    draw.ellipse([(22, 34), (26, 38)], fill=color)

def draw_about_icon(draw, color):
    """关于 - 信息"""
    cx, cy = SIZE // 2, SIZE // 2
    draw.ellipse([(8, 8), (40, 40)], outline=color, width=3)
    draw.ellipse([(20, 12), (28, 18)], fill=color)
    draw.rectangle([(21, 22), (27, 38)], fill=color)

def create_icon(filename, draw_func, color="#666666"):
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw_func(draw, color)
    img.save(filename, 'PNG')
    print(f'Created: {filename}')

img_dir = 'd:/TEXT/news/images/'

# Profile menu icons
create_icon(img_dir + 'icon_collection.png', draw_collection_icon, '#ff6700')
create_icon(img_dir + 'icon_comment.png', draw_comment_icon, '#4CAF50')
create_icon(img_dir + 'icon_notification.png', draw_notification_icon, '#FF9800')
create_icon(img_dir + 'icon_settings.png', draw_settings_icon, '#666666')
create_icon(img_dir + 'icon_help.png', draw_help_icon, '#F44336')
create_icon(img_dir + 'icon_about.png', draw_about_icon, '#2196F3')

# Avatar icon (default user avatar)
avatar_img = Image.new('RGBA', (100, 100), (0, 0, 0, 0))
avatar_draw = ImageDraw.Draw(avatar_img)
# Circle background
avatar_draw.ellipse([(5, 5), (95, 95)], fill='#FFE0B2')
# Head
avatar_draw.ellipse([(30, 20), (70, 50)], fill='#5D4037')
# Body
avatar_draw.pieslice([(15, 45), (85, 90)], 180, 360, fill='#5D4037')
avatar_img.save(img_dir + 'icon_avatar.png', 'PNG')
print(f'Created: {img_dir}icon_avatar.png')

print('All profile icons generated!')
