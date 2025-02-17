// Menu initialization and rendering
let menuData = null;

// Fetch menu data from JSON file
async function loadMenuData() {
    try {
        console.log('Loading menu data...');
        const response = await fetch('js/menu-data.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Menu data loaded successfully:', data);
        return data;
    } catch (error) {
        console.error('Error loading menu data:', error);
        throw error; // Re-throw to handle in the calling function
    }
}

// Create menu item card with proper error handling
function createMenuItemCard(item) {
    try {
        if (!item || typeof item !== 'object') {
            throw new Error('Invalid item data');
        }

        const card = document.createElement('div');
        card.className = 'pizza-card';
        card.setAttribute('role', 'listitem');
        
        // Validate required properties
        const requiredProps = ['image', 'name', 'category', 'description', 'price'];
        requiredProps.forEach(prop => {
            if (!(prop in item)) {
                throw new Error(`Missing required property: ${prop}`);
            }
        });

        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="pizza-image" 
                onerror="this.src='https://via.placeholder.com/300x200?text=Image+Not+Found'">
            <div class="pizza-info">
                <span class="category-tag">${item.category}</span>
                <h3>${item.name}</h3>
                <p class="pizza-description">${item.description}</p>
                <div class="pizza-price">$${item.price.toFixed(2)}</div>
                <button class="add-to-cart" 
                    onclick="addToCart(${JSON.stringify(item)})" 
                    aria-label="Add ${item.name} to cart">
                    Add to Cart
                </button>
            </div>
        `;
        return card;
    } catch (error) {
        console.error('Error creating menu item card:', error);
        return createErrorCard(error.message);
    }
}

// Create error card for display
function createErrorCard(message) {
    const card = document.createElement('div');
    card.className = 'pizza-card error';
    card.innerHTML = `
        <div class="pizza-info">
            <h3>Error</h3>
            <p class="pizza-description">${message}</p>
        </div>
    `;
    return card;
}

// Display error message in grid
function displayErrorInGrid(gridId, message) {
    console.error(`Error in grid ${gridId}:`, message);
    const grid = document.getElementById(gridId);
    if (grid) {
        grid.innerHTML = `<div class="error-message" role="alert">${message}</div>`;
    }
}

// Initialize menu section with error handling
function initializeMenuSection(items, gridId, sectionName) {
    console.log(`Initializing ${sectionName} section...`);
    const grid = document.getElementById(gridId);
    
    if (!grid) {
        console.error(`Grid element not found: ${gridId}`);
        return;
    }

    // Clear existing content
    grid.innerHTML = '';

    if (!Array.isArray(items)) {
        displayErrorInGrid(gridId, `Unable to load ${sectionName}. Invalid data format.`);
        return;
    }

    if (items.length === 0) {
        displayErrorInGrid(gridId, `No ${sectionName} available at the moment.`);
        return;
    }

    items.forEach(item => {
        try {
            const card = createMenuItemCard(item);
            grid.appendChild(card);
        } catch (error) {
            console.error(`Error creating card for ${sectionName} item:`, error);
            grid.appendChild(createErrorCard(error.message));
        }
    });
}

// Initialize menu with comprehensive error handling
async function initializeMenu() {
    try {
        console.log('Initializing menu...');
        menuData = await loadMenuData();

        if (!menuData || typeof menuData !== 'object') {
            throw new Error('Invalid menu data format');
        }

        // Initialize each section independently
        const sections = [
            { data: menuData.pizzas, id: 'pizzaGrid', name: 'pizzas' },
            { data: menuData.beverages, id: 'beverageGrid', name: 'beverages' },
            { data: menuData.sides, id: 'sidesGrid', name: 'sides' }
        ];

        sections.forEach(section => {
            initializeMenuSection(section.data, section.id, section.name);
        });

        console.log('Menu initialization completed successfully');
    } catch (error) {
        console.error('Critical error initializing menu:', error);
        const errorMessage = 'Sorry, there was an error loading the menu. Please try again later.';
        ['pizzaGrid', 'beverageGrid', 'sidesGrid'].forEach(gridId => {
            displayErrorInGrid(gridId, errorMessage);
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeMenu);