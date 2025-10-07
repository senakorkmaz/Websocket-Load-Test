const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

let connections = new Map();
let messageCount = 0;

console.log(`WebSocket server started on port ${PORT}`);

wss.on('connection', (ws, req) => {
    const clientId = uuidv4();
    const currentConnections = connections.size;
    
    // Connection delay after 1500 connections
    const connectionDelay = currentConnections > 1500 
      ? Math.floor(Math.random() * 200) + 100  // 100-300ms delay
      : 0;
    
    setTimeout(() => {
      connections.set(clientId, ws);
      
      if (connectionDelay > 0) {
        console.log(`Connection delay: ${connectionDelay}ms (Total connections: ${connections.size})`);
      }
      
      ws.send(JSON.stringify({
        type: 'welcome',
        clientId: clientId,
        message: 'Connected to WebSocket server',
        connectionDelay: connectionDelay
      }));
    }, connectionDelay);

    ws.on('message', (data) => {
        try {
          const message = JSON.parse(data);
          messageCount++;
          
          // CPU-intensive operation to increase response time
          let slowdownResult = 0;
          for (let i = 0; i < 50000; i++) {
            slowdownResult += Math.sqrt(i) * Math.random();
          }
          
          // Memory-intensive operation
          const heavyData = [];
          for (let i = 0; i < 500; i++) {
            heavyData.push({
              id: uuidv4(),
              timestamp: new Date().toISOString(),
              randomData: Math.random().toString(36).substring(2, 15),
              nestedObject: {
                value1: Math.random(),
                value2: Math.random(),
                value3: Math.random()
              }
            });
          }
          
          // Simulate processing delay (increases with connection count)
          const baseDelay = Math.floor(Math.random() * 200) + 100; // 100-300ms base delay
          const loadFactor = Math.floor(connections.size / 5); // Extra delay based on connections
          const totalDelay = baseDelay + loadFactor;
          
          // Synchronous blocking delay - this will cause real timeout
          const startTime = Date.now();
          while (Date.now() - startTime < totalDelay) {
            // Block CPU for totalDelay milliseconds
            Math.sqrt(Math.random());
          }
          
          const response = {
            type: 'echo',
            originalMessage: message,
            clientId: clientId,
            totalMessages: messageCount,
            activeConnections: connections.size,
            processingTime: totalDelay,
            heavyDataSize: heavyData.length,
            serverLoad: slowdownResult.toFixed(2)
          };
          
          ws.send(JSON.stringify(response));
          
          if (messageCount % 100 === 0) {
            console.log(`Message processing delay: ${totalDelay}ms (Connections: ${connections.size}, Total messages: ${messageCount})`);
          }
          
        } catch (error) {
          console.error('Error parsing message:', error);
        }
      });

      ws.on('close', () => {
        connections.delete(clientId);
      });
      
      ws.on('error', (error) => {
        console.error(`WebSocket error for client ${clientId}:`, error);
        connections.delete(clientId);
      });
    });
    
    process.on('SIGINT', () => {
      console.log('\nShutting down server...');
      wss.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    });