# Deploying QueueLess Frontend

## Option 1: GitHub Pages (Free & Instant)

1. Push your latest commits to GitHub:
   ```powershell
   git push origin main
   ```
2. Open your repository on GitHub:
   `https://github.com/dhanushyadhanushya63-dotcom/QueueLess-Smart-Appointment-Queue-Management-System`
3. Go to **Settings** → **Pages**.
4. Under **Build and deployment**:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main`
   - **Folder**: `/ (root)`
5. Click **Save**. Within ~1 minute, your live demo will be available at:
   `https://dhanushyadhanushya63-dotcom.github.io/QueueLess-Smart-Appointment-Queue-Management-System/`

## Option 2: Netlify / Vercel

- Drag-and-drop the project folder (or connect the GitHub repo directly) with **no build command** and **publish directory = `.`**.

## Option 3: Local Preview in VS Code

- **Recommended**: Install the **Live Server** extension, right-click `index.html` → **Open with Live Server**.
- **Terminal alternative**:
  ```powershell
  npx serve . -l 5500
  ```
