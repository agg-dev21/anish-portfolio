@echo off
rem Renders tools\share-card.html to images\share\home.jpg (the picture shown when the site link is shared).
cd /d "%~dp0.."
"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=3000 --screenshot="%cd%\images\share\home.png" "file:///%cd:\=/%/tools/share-card.html"
python -c "from PIL import Image; Image.open('images/share/home.png').convert('RGB').save('images/share/home.jpg', quality=88, optimize=True, progressive=True)"
del images\share\home.png
