const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ShopEase API',
      version: '1.0.0',
      description: `
## ShopEase E-Commerce REST API

A fully-featured e-commerce backend API built with Node.js, Express.js, and PostgreSQL.

### Features
- **Authentication**: JWT-based auth with refresh tokens
- **Products**: Full CRUD with search, filtering, pagination
- **Orders**: Order management with M-Pesa STK Push integration
- **Cart**: Session-based shopping cart
- **Admin**: Dashboard analytics, user/order management
- **Payments**: M-Pesa Daraja API (STK Push)

### Authentication
All protected endpoints require a Bearer token in the Authorization header:
\`Authorization: Bearer <your_token>\`

### Default Admin Credentials (Development)
- Email: \`admin@shopease.com\`
- Password: \`Admin@123\`
      `,
      contact: { name: 'ShopEase Support', email: 'dev@shopease.com' },
      license: { name: 'MIT' }
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Development' },
      { url: 'https://api.shopease.com', description: 'Production' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            total: { type: 'integer' },
            page: { type: 'integer' },
            limit: { type: 'integer' },
            pages: { type: 'integer' }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            first_name: { type: 'string' },
            last_name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            phone: { type: 'string' },
            role: { type: 'string', enum: ['admin', 'customer'] },
            status: { type: 'string', enum: ['active', 'pending', 'suspended', 'banned'] },
            avatar_url: { type: 'string' },
            created_at: { type: 'string', format: 'date-time' }
          }
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Nike Air Max 90' },
            slug: { type: 'string', example: 'nike-air-max-90' },
            description: { type: 'string' },
            price: { type: 'number', format: 'decimal', example: 12500 },
            compare_price: { type: 'number', format: 'decimal' },
            stock_quantity: { type: 'integer' },
            brand: { type: 'string' },
            images: { type: 'array', items: { type: 'object' } },
            rating_avg: { type: 'number' },
            rating_count: { type: 'integer' },
            category_name: { type: 'string' },
            is_featured: { type: 'boolean' },
            is_active: { type: 'boolean' }
          }
        },
        Order: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            order_number: { type: 'string', example: 'ORD-1234567890-ABCD' },
            status: { type: 'string', enum: ['pending','confirmed','processing','shipped','delivered','cancelled','refunded'] },
            subtotal: { type: 'number' },
            total_amount: { type: 'number' },
            shipping_amount: { type: 'number' },
            items: { type: 'array', items: { type: 'object' } },
            created_at: { type: 'string', format: 'date-time' }
          }
        }
      }
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Products', description: 'Product management' },
      { name: 'Cart', description: 'Shopping cart operations' },
      { name: 'Orders', description: 'Order management' },
      { name: 'Payments', description: 'M-Pesa payment processing' },
      { name: 'Admin', description: 'Admin-only endpoints' }
    ]
  },
  apis: ['./src/routes/*.js']
};

module.exports = swaggerJsdoc(options);
