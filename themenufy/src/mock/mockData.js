export const mockOrders = [
    {
      _id: "order123456",
      eventType: "Anniversaire",
      clientName: "Rzigui Mayssa",
      eventDate: "2025-05-10",
      guestCount: 20,
      dishes: [
        {
          dishId: "dish1",
          selectedOptions: {
            "Taille": "Moyen (10-15 pers.)",
            "Sélection": "Premium"
          },
          quantity: 1
        },
        {
          dishId: "dish3",
          selectedOptions: {
            "Nombre d'étages": "4 étages (20-30 pers.)",
            "Décoration": "Fleurs fraîches",
            "Saveur": "Fruits rouges"
          },
          quantity: 1
        }
      ],
      totalPrice: 255.00,
      status: "Confirmée",
      createdAt: "2025-04-27T14:30:00Z"
    },
    {
      _id: "order654321",
      eventType: "Événement professionnel",
      clientName: "Société Alpha",
      eventDate: "2025-06-15",
      guestCount: 60,
      dishes: [
        {
          dishId: "dish2",
          selectedOptions: {
            "Quantité": "40 pièces",
            "Options": "Sans gluten"
          },
          quantity: 2
        },
        {
          dishId: "dish4",
          selectedOptions: {
            "Variété": "5 salades",
            "Option": "Végan"
          },
          quantity: 1
        }
      ],
      totalPrice: 205.00,
      status: "En attente",
      createdAt: "2025-04-26T11:00:00Z"
    }
  ];
  