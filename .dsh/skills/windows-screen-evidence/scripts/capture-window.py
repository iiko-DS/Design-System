"""List visible Windows windows, then capture one of them to a PNG (read-only).

Usage:
  python capture-window.py                    # список окон: hwnd, rect, title
  python capture-window.py "Google Chrome"    # снять первое окно с такой подстрокой в заголовке
  python capture-window.py 66608              # снять окно по hwnd

Кадр кладётся в %LOCALAPPDATA%/Temp/window-<hwnd>.png и смотрится своим зрением
(vision_analyze), а не пересылается в другой инструмент.
"""
import ctypes
import ctypes.wintypes as wt
import os
import sys

user32 = ctypes.windll.user32
user32.SetProcessDPIAware()          # без этого прямоугольники приходят в масштабе экрана


def list_windows():
    out = []

    def cb(hwnd, _lparam):
        if not user32.IsWindowVisible(hwnd):
            return True
        n = user32.GetWindowTextLengthW(hwnd)
        if n == 0:
            return True
        buf = ctypes.create_unicode_buffer(n + 1)
        user32.GetWindowTextW(hwnd, buf, n + 1)
        r = wt.RECT()
        user32.GetWindowRect(hwnd, ctypes.byref(r))
        if r.right - r.left > 300 and r.bottom - r.top > 200:
            out.append((hwnd, buf.value, (r.left, r.top, r.right, r.bottom)))
        return True

    cb_t = ctypes.WINFUNCTYPE(ctypes.c_bool, wt.HWND, wt.LPARAM)
    user32.EnumWindows(cb_t(cb), 0)
    return out


def capture(hwnd):
    from PIL import Image
    gdi32 = ctypes.windll.gdi32
    r = wt.RECT()
    user32.GetWindowRect(hwnd, ctypes.byref(r))
    w, h = r.right - r.left, r.bottom - r.top
    hdc = user32.GetWindowDC(hwnd)
    mdc = gdi32.CreateCompatibleDC(hdc)
    bmp = gdi32.CreateCompatibleBitmap(hdc, w, h)
    gdi32.SelectObject(mdc, bmp)
    user32.PrintWindow(hwnd, mdc, 2)      # 2 = PW_RENDERFULLCONTENT: снимает и перекрытое окно

    class HDR(ctypes.Structure):
        _fields_ = [('biSize', wt.DWORD), ('biWidth', ctypes.c_long), ('biHeight', ctypes.c_long),
                    ('biPlanes', wt.WORD), ('biBitCount', wt.WORD), ('biCompression', wt.DWORD),
                    ('biSizeImage', wt.DWORD), ('biXPelsPerMeter', ctypes.c_long),
                    ('biYPelsPerMeter', ctypes.c_long), ('biClrUsed', wt.DWORD),
                    ('biClrImportant', wt.DWORD)]

    bi = HDR()
    bi.biSize = ctypes.sizeof(HDR)
    bi.biWidth = w
    bi.biHeight = -h                     # отрицательная высота = top-down
    bi.biPlanes = 1
    bi.biBitCount = 32
    bi.biCompression = 0
    buf = ctypes.create_string_buffer(w * h * 4)
    gdi32.GetDIBits(mdc, bmp, 0, h, buf, ctypes.byref(bi), 0)
    im = Image.frombuffer('RGBA', (w, h), buf, 'raw', 'BGRA', 0, 1).convert('RGB')
    out = os.path.join(os.environ['LOCALAPPDATA'], 'Temp', 'window-%s.png' % hwnd)
    im.save(out)
    return out, im.size


def main():
    wins = list_windows()
    print('экран: %s x %s' % (user32.GetSystemMetrics(0), user32.GetSystemMetrics(1)))
    for hwnd, title, rect in wins:
        print('%-8s %-28s %s' % (hwnd, rect, title[:110]))
    arg = sys.argv[1] if len(sys.argv) > 1 else None
    if not arg:
        return
    target = None
    for hwnd, title, rect in wins:
        if str(hwnd) == arg or arg.lower() in title.lower():
            target = hwnd
            break
    if target is None:
        print('окно не найдено:', arg)
        return
    path, size = capture(target)
    print('кадр:', path, size)


if __name__ == '__main__':
    main()
