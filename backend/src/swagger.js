import swaggerAutogen from 'swagger-autogen';

//---------- Generation of documentation

const doc = {
  info: {
    title: 'My API',
    description: 'Description'
  },
  host: '192.168.75.41:8080'
};

const outputFile = './swagger-output.json';
const routes = ['./src/index.js'];

/* NOTE: If you are using the express Router, you must pass in the 'routes' only the 
root file where the route starts, such as index.js, app.js, routes.js, etc ... */

swaggerAutogen()(outputFile, routes, doc);

