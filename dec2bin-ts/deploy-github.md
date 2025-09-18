# Deploy Dec2Bin to GitHub Pages

## Steps to make your Dec2Bin app accessible to everyone:

### 1. Create GitHub Repository
```bash
# Initialize git repository
git init
git add .
git commit -m "Initial commit: Dec2Bin converter"

# Create repository on GitHub.com
# Then connect it:
git remote add origin https://github.com/YOUR_USERNAME/dec2bin-converter.git
git branch -M main
git push -u origin main
```

### 2. Enable GitHub Pages
1. Go to your repository on GitHub.com
2. Click **Settings** tab
3. Scroll to **Pages** section
4. Under **Source**, select **Deploy from a branch**
5. Choose **main** branch and **/ (root)** folder
6. Click **Save**

### 3. Update File Structure for GitHub Pages
Move `web/standalone.html` to root as `index.html`:
```bash
cp web/standalone.html index.html
```

### 4. Your Live URL
After deployment, your app will be available at:
```
https://YOUR_USERNAME.github.io/dec2bin-converter
```

## Alternative: Use the web/ folder
If you want to keep the current structure:
1. In GitHub Pages settings, choose **main** branch and **/web** folder
2. Rename `web/standalone.html` to `web/index.html`
3. URL will be: `https://YOUR_USERNAME.github.io/dec2bin-converter`
