const { spawn } = require('child_process');
const path = require('path');

const runAiServer = () => {
  console.log('Starting AI Microservice (FastAPI via Python)...');
  
  const pythonPath = 'python'; 
  const mainPath = path.join(__dirname, 'main.py');
  
  const child = spawn(pythonPath, [mainPath], {
    stdio: 'inherit',
    shell: true
  });

  child.on('close', (code) => {
    console.log(`AI Server process exited with code ${code}`);
  });
};

runAiServer();
