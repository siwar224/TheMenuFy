const swaggerAutogen = require('swagger-autogen')();

const doc = {
  info: {
    title: 'API Nutrition Pro',
    description: 'API complète pour la gestion nutritionnelle avec authentification JWT',
    version: '1.0.0',
    contact: {
      name: "Support Technique",
      email: "support@nutritionpro.com",
      url: "https://www.nutritionpro.com/contact"
    },
    license: {
      name: "Propriétaire",
      url: "https://www.nutritionpro.com/terms"
    }
  },
  host: process.env.API_HOST || 'localhost:5000',
  basePath: '/api',
  schemes: ['http', process.env.NODE_ENV === 'production' ? 'https' : 'http'],
  consumes: ['application/json'],
  produces: ['application/json'],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT obtenu après authentification'
      }
    }
  },
  tags: [
    { name: 'Auth', description: 'Authentification des utilisateurs' },
    { name: 'Users', description: 'Gestion des profils utilisateurs' },
    { name: 'Nutrition', description: 'Calculs nutritionnels et recommandations' },
    { name: 'Meal Kits', description: 'Gestion des kits repas' },
    { name: 'Events', description: 'Gestion des types d\'événements' },
    { name: 'Cart', description: 'Gestion du panier' },
    { name: 'Reviews', description: 'Gestion des avis et commentaires' },
    { name: 'Dishes', description: 'Gestion des plats et menus' },
    { name: 'Custom Orders', description: 'Gestion des commandes personnalisées' }
  ],
  definitions: {
    User: {
      type: 'object',
      properties: {
        firstName: { type: 'string' },
        lastName: { type: 'string' },
        email: { type: 'string', format: 'email' },
        role: { type: 'string', enum: ['superadmin', 'admin', 'user'] },
        profilePic: { type: 'string' },
        healthProfile: { $ref: '#/definitions/HealthProfile' }
      }
    },
    HealthProfile: {
      type: 'object',
      required: ['age', 'gender', 'weight', 'height', 'activityLevel', 'weightGoal'],
      properties: {
        age: { type: 'number', minimum: 18, maximum: 120 },
        gender: { type: 'string', enum: ['male', 'female'] },
        weight: { type: 'number' },
        height: { type: 'number' },
        activityLevel: { type: 'string', enum: ['sedentary', 'light', 'moderate', 'active', 'very active'] },
        weightGoal: { type: 'string', enum: ['lose', 'maintain', 'gain'] },
        dailyCalories: { type: 'number' }
      }
    },
    MealKit: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        price: { type: 'number' },
        nutritionalInfo: {
          type: 'object',
          properties: {
            calories: { type: 'number' },
            proteins: { type: 'number' },
            carbs: { type: 'number' },
            fats: { type: 'number' }
          }
        }
      }
    },
    Dish: {
      type: 'object',
      required: ['name', 'description', 'category', 'basePrice'],
      properties: {
        name: { type: 'string', example: "Filet mignon de boeuf" },
        description: { type: 'string', example: "Filet mignon avec sauce au choix et accompagnements" },
        category: { type: 'string', example: "Plat principal" },
        image: { type: 'string', example: "/images/dishes/filet-mignon.jpg" },
        basePrice: { type: 'number', example: 24.99 },
        allergens: { type: 'array', items: { type: 'string' }, example: ["gluten", "lactose"] },
        recommendedForEvents: { type: 'array', items: { type: 'string' }, example: ["Mariage", "Anniversaire"] },
        customizationOptions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', example: "Sauce" },
              options: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string', example: "Béarnaise" },
                    price: { type: 'number', example: 2.5 }
                  }
                }
              }
            }
          }
        },
        isActive: { type: 'boolean', example: true }
      }
    },
    DishInput: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        category: { type: 'string' },
        image: { type: 'string' },
        basePrice: { type: 'number' },
        allergens: { type: 'array', items: { type: 'string' } },
        recommendedForEvents: { type: 'array', items: { type: 'string' } },
        customizationOptions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              options: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    price: { type: 'number' }
                  }
                }
              }
            }
          }
        },
        isActive: { type: 'boolean' }
      }
    },
    CartItem: {
      type: 'object',
      required: ['dish', 'quantity'],
      properties: {
        dish: { $ref: '#/definitions/Dish' },
        quantity: { type: 'number', minimum: 1 },
        selectedCustomizations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              optionName: { type: 'string' },
              selectedOption: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  price: { type: 'number' }
                }
              }
            }
          }
        },
        specialInstructions: { type: 'string' },
        eventType: { type: 'string', example: "Mariage" },
        eventDate: { type: 'string', format: 'date-time' },
        guestCount: { type: 'number', example: 50 },
        theme: { type: 'string', example: "Soirée étoilée" },
        requirements: { type: 'string' }
      }
    },
    Review: {
      type: 'object',
      required: ['mealKit', 'rating'],
      properties: {
        rating: { type: 'number', minimum: 1, maximum: 5 },
        comment: { type: 'string' },
        sentiment: { type: 'string', enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE'] }
      }
    },
    EventType: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        minimumGuestCount: { type: 'number' }
      }
    },
    CustomOrder: {
      type: 'object',
      required: ['eventType', 'eventDate', 'guestCount', 'dishes'],
      properties: {
        eventType: { type: 'string' },
        eventDate: { type: 'string', format: 'date-time' },
        guestCount: { type: 'number', minimum: 1 },
        dishes: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              dish: { $ref: '#/definitions/Dish' },
              quantity: { type: 'number', minimum: 1 }
            }
          }
        }
      }
    },
    responses: {
      UnauthorizedError: {
        description: "Token manquant ou invalide"
      },
      NotFoundError: {
        description: "Ressource non trouvée"
      },
      ValidationError: {
        description: "Erreur de validation des données",
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                message: { type: 'string' },
                errors: { type: 'object' }
              }
            }
          }
        }
      }
    }
  }
};

const outputFile = './swagger-output.json';
const endpointsFiles = [
  './routes/upload.js',
  './routes/userRoutes.js',
  './routes/YasmineReviewRoute.js',
  './routes/mealKitRoutes.js',
  './routes/eventTypeRoutes.js',
  './routes/dishRoutes.js',
  './routes/cartRoutes.js',
  './routes/customOrderRoutes.js'
];

swaggerAutogen(outputFile, endpointsFiles, doc);