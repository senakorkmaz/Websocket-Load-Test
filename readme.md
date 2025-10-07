# Simple WebSocket Project

A basic WebSocket server and client implementation for testing and development purposes. This project provides a simple echo server that can handle multiple concurrent connections. The included client is for basic testing - for actual load testing, use JMeter with the provided test plan.

## Features

- **WebSocket Server**: Handles multiple concurrent connections with unique client IDs
- **Echo Functionality**: Server echoes back all received messages with additional metadata
- **Connection Tracking**: Monitors active connections and total message count
- **Performance Testing**: Intentionally slow server for load testing purposes
  - CPU-intensive operations on each message
  - Memory-intensive object creation
  - Variable response delays (100-300ms base + connection-based scaling)
  - Connection delays after 1500+ connections
- **Performance Metrics**: Tracks processing time, server load, and connection statistics
- **Graceful Shutdown**: Proper cleanup on server and client termination

## Project Structure

```
websocket-load-test/
├── server.js          # WebSocket server implementation
├── package.json       # Project dependencies and scripts
├── websocket-test.jmx # JMeter test plan for load testing
└── readme.md          # This file
```

## Installation

1. Clone or download the project
2. Install dependencies:
   ```bash
   npm install
   ```

## Usage

### Starting the Server

```bash
npm start
# or
node server.js
```

The server will start on port 8080 by default. You can change the port by setting the `PORT` environment variable:

```bash
PORT=3000 npm start
```


## How It Works

### Server (`server.js`)

The server is intentionally designed to be slow for load testing purposes:

**Connection Handling:**
- Creates a WebSocket server on the specified port
- Assigns a unique UUID to each connecting client
- Tracks all active connections in a Map
- After 1500+ connections: adds 100-300ms connection delay

**Message Processing:**
- CPU-intensive operations: 50,000 iterations of mathematical calculations
- Memory-intensive operations: creates 500 objects per message
- Synchronous blocking delay: 100-300ms base + (connections/5)ms
- Echoes back all received messages with performance metadata

**Performance Metrics in Response:**
- Original message content
- Client ID
- Total message count
- Number of active connections
- Processing time (actual delay applied)
- Heavy data size (objects created)
- Server load (CPU calculation result)

**Logging:**
- Connection delays (only when delay > 0)
- Message processing delays (every 100 messages)
- Displays current connection count and total messages


## Message Format

### Client to Server
```json
{
  "type": "test",
  "message": "Test message 1",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### Server Response
```json
{
  "type": "echo",
  "originalMessage": { /* original message */ },
  "clientId": "uuid-here",
  "totalMessages": 42,
  "activeConnections": 5,
  "processingTime": 145,
  "heavyDataSize": 500,
  "serverLoad": "123456.78"
}
```

### Welcome Message
```json
{
  "type": "welcome",
  "clientId": "uuid-here",
  "message": "Connected to WebSocket server",
  "connectionDelay": 0
}
```

Note: `connectionDelay` will be 100-300ms when total connections exceed 1500.

## Load Testing with JMeter

This project includes a JMeter test plan (`websocket-test.jmx`) for load testing. The server is intentionally designed to be slow and resource-intensive.

### Server Performance Characteristics

**Response Time:**
- Base delay: 100-300ms (random)
- Load-based scaling: +1ms per 5 connections
- Example: With 500 connections, expect 200-400ms response times

**Connection Time:**
- 0-1500 connections: Fast (no delay)
- 1500+ connections: 100-300ms delay per new connection

**Resource Usage:**
- CPU: Intensive mathematical operations per message
- Memory: 500 objects created per message
- Blocking: Synchronous delays (causes real timeout under load)

### Using JMeter for Load Testing

1. **Start the WebSocket server**:
   ```bash
   npm start
   ```

2. **Open JMeter** and load the test plan:
   - Open `websocket-test.jmx` in JMeter
   - Configure the WebSocket server URL if needed (default: `ws://localhost:8080`)

3. **Configure test parameters**:
   - Number of threads (users): Start with 100, increase to 500-2000
   - Ramp-up period: 30-60 seconds recommended
   - Response timeout: Set to 100-500ms to observe timeout behavior
   - Message sending frequency: Adjust based on desired load

4. **Run the test** and analyze results

### Expected Results

**Low Load (10-100 connections):**
- Response time: 100-200ms
- Timeout rate: Low
- CPU: 20-40%

**Medium Load (100-500 connections):**
- Response time: 200-400ms
- Timeout rate: Moderate (if timeout < 300ms)
- CPU: 60-90%

**High Load (500-1500 connections):**
- Response time: 300-600ms
- Timeout rate: High (if timeout < 500ms)
- CPU: 90-100%

**Extreme Load (1500+ connections):**
- Response time: 400-800ms+
- Connection time: +100-300ms
- Timeout rate: Very high
- CPU: 100%
- Server may become unresponsive


## Dependencies

- **ws**: WebSocket library for Node.js
- **uuid**: UUID generation for unique client identification

## Environment Variables

- `PORT`: Server port (default: 8080)

## License

MIT
