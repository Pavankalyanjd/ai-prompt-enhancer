#!/usr/bin/env python3
import struct
import zlib
import os

def create_png(width, height, pixels):
    def png_chunk(chunk_type, data):
        chunk_len = struct.pack('>I', len(data))
        chunk_data = chunk_type + data
        chunk_crc = struct.pack('>I', zlib.crc32(chunk_data) & 0xffffffff)
        return chunk_len + chunk_data + chunk_crc

    signature = b'\x89PNG\r\n\x1a\n'
    ihdr_data = struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)
    ihdr = png_chunk(b'IHDR', ihdr_data)

    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'
        for x in range(width):
            idx = (y * width + x) * 4
            raw_data += pixels[idx:idx+4]
    
    compressed = zlib.compress(raw_data, 9)
    idat = png_chunk(b'IDAT', compressed)
    iend = png_chunk(b'IEND', b'')
    
    return signature + ihdr + idat + iend

def create_icon(size):
    pixels = bytearray(size * size * 4)
    
    cx, cy = size // 2, size // 2
    r = size // 2 - 1
    
    for y in range(size):
        for x in range(size):
            idx = (y * size + x) * 4
            dx, dy = x - cx, y - cy
            dist_sq = dx * dx + dy * dy
            
            if dist_sq <= r * r:
                pixels[idx] = 118
                pixels[idx + 1] = 143
                pixels[idx + 2] = 255
                pixels[idx + 3] = 255
                
                dist = dist_sq ** 0.5
                star_dist_sq = (cx - x) ** 2 + (cy - y) ** 2
                star_dist = star_dist_sq ** 0.5
                
                if star_dist < size * 0.28 and star_dist > size * 0.08:
                    pixels[idx] = 255
                    pixels[idx + 1] = 255
                    pixels[idx + 2] = 255
                    pixels[idx + 3] = 255
    
    for y in range(size):
        for x in range(size):
            idx = (y * size + x) * 4
            star_dist_sq = (cx - x) ** 2 + (cy - y) ** 2
            if star_dist_sq < (size * 0.12) ** 2:
                pixels[idx] = 118
                pixels[idx + 1] = 143
                pixels[idx + 2] = 255
                pixels[idx + 3] = 255

    return create_png(size, size, bytes(pixels))

if __name__ == '__main__':
    script_dir = os.path.dirname(os.path.abspath(__file__))
    
    for size in [16, 48, 128]:
        png_data = create_icon(size)
        filename = os.path.join(script_dir, f'icon{size}.png')
        with open(filename, 'wb') as f:
            f.write(png_data)
        print(f'Created icon{size}.png')
    
    print('All icons generated!')
