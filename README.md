# Banker's Algorithm Simulator

An interactive full-stack web application demonstrating **Banker's Algorithm** for deadlock avoidance in Operating Systems, styled with a clean **editorial grid / magazine design**.

## Features
- **Dashboard**: Total processes, resource types, available vector, system status (SAFE/UNSAFE), and last simulation summary.
- **Process & Resource Configuration**: Dynamically add/remove processes (`P0`, `P1`, ...) and resource types (`A`, `B`, `C`, ...), load sample data, or reset.
- **Resource Allocation Matrices**: Interactive Allocation, Maximum, and auto-calculated Need (`Max - Alloc`) matrices with input validation.
- **Algorithm Simulation**: Execute, Next Step, Previous Step, Auto Play, and Reset controls with live Work/Need inspection and step-by-step trace.
- **Graphical Visualization**: Process cards highlighting Waiting, Executing, Completed (green), and Blocked (red) states.
- **Resource Request Simulator**: Submit dynamic resource requests and verify whether they can be safely granted.
- **Learning Guide**: Clear explanations of Banker's Algorithm, deadlock, safe/unsafe states, and data structures.

## Project Structure
```
Bankers-algorithm/
  frontend/
    index.html
    css/style.css
    js/
      main.js
      simulation.js
      visualization.js
  backend/
    server.js
    package.json
    routes/simulationRoutes.js
    controllers/simulationController.js
    algorithms/bankersAlgorithm.js
  README.md
  .gitignore
```

## Setup & Execution

### 1. Run with Node.js & Express Backend
```bash
cd backend
npm install
npm start
```
Then open `http://localhost:5000` in your browser. The sidebar status indicator will show **Backend Connected**.

### 2. Run Frontend Standalone
Open `frontend/index.html` directly in your browser (or via VS Code Live Server). The app automatically runs in **Frontend Mode (Local)** if the backend is not running.
