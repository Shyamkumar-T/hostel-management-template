// data.js
// Rationale: Expanded fake CMS data for deeper interactivity
const roomsData = [
    {
        id: 'room-1',
        title: 'Executive Single AC',
        type: 'single',
        beds: 1,
        ac: true,
        bathroom: 'attached',
        price: 18500,
        deposit: 37000,
        available: 2,
        images: ['../images/rooms/private.png'],
        amenities: ['Work Desk', 'Wardrobe', 'Mini Fridge', 'Smart TV']
    },
    {
        id: 'room-2',
        title: 'Standard Single AC',
        type: 'single',
        beds: 1,
        ac: true,
        bathroom: 'attached',
        price: 15000,
        deposit: 30000,
        available: 5,
        images: ['../images/rooms/private.png'],
        amenities: ['Work Desk', 'Wardrobe']
    },
    {
        id: 'room-3',
        title: 'Premium Double Sharing AC',
        type: 'double',
        beds: 2,
        ac: true,
        bathroom: 'attached',
        price: 11500,
        deposit: 23000,
        available: 8,
        images: ['../images/rooms/private.png'],
        amenities: ['Twin Desks', 'Splits AC', 'Balcony']
    },
    {
        id: 'room-4',
        title: 'Standard Double Sharing',
        type: 'double',
        beds: 2,
        ac: false,
        bathroom: 'attached',
        price: 8500,
        deposit: 17000,
        available: 14,
        images: ['../images/rooms/private.png'],
        amenities: ['Twin Desks', 'Ceiling Fan']
    },
    {
        id: 'room-5',
        title: 'Triple Sharing Economy',
        type: 'dorm',
        beds: 3,
        ac: false,
        bathroom: 'shared',
        price: 6000,
        deposit: 12000,
        available: 4,
        images: ['../images/rooms/dorm.png'],
        amenities: ['Individual Lockers', 'Ceiling Fan']
    },
    {
        id: 'room-6',
        title: '4-Bed Dormitory AC',
        type: 'dorm',
        beds: 4,
        ac: true,
        bathroom: 'attached',
        price: 7500,
        deposit: 15000,
        available: 12,
        images: ['../images/rooms/dorm.png'],
        amenities: ['Bunk Beds', 'Personal Lockers', 'Central AC']
    }
];

// Helper to format currency
const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(price);
};
