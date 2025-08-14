#!/usr/bin/env node

const axios = require('axios');

async function getLogs() {
  try {
    const response = await axios.get('http://localhost:3001/api/debug/logs');
    const { summary, logs } = response.data.data;
    
    console.log('=== API LOGS SUMMARY ===');
    console.log(summary);
    console.log('\n=== RECENT REQUESTS ===');
    
    logs.slice(-10).forEach(log => {
      if (log.type === 'REQUEST') {
        console.log(`→ ${log.method} ${log.path} | JWT: ${log.jwt}`);
        if (log.body) console.log(`  Body: ${JSON.stringify(log.body)}`);
      } else if (log.type === 'RESPONSE') {
        console.log(`← Status: ${log.status} | Duration: ${log.duration}ms`);
      } else if (log.type === 'ERROR') {
        console.log(`✗ Error: ${log.error} | Status: ${log.status}`);
      }
    });
    
    console.log('\n=== COPY THIS FOR DEBUGGING ===');
    console.log('```');
    console.log(summary);
    console.log('```');
    
  } catch (error) {
    console.error('Error fetching logs:', error.message);
    console.log('Make sure the Next.js dev server is running on port 3001');
  }
}

getLogs();