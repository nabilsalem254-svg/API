
// API Configuration
const API_URL = 'https://forkify-api.herokuapp.com/api/v2/recipes';
const FALLBACK_IMAGE = 'https://via.placeholder.com/400x300?text=No+Image+Available';
const WEEKLY_MEAL_TYPES = ['breakfast', 'lunch', 'dinner'];
const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Fallback recipes in case API is not available
const FALLBACK_RECIPES = {
    'pizza': [
        { 
            id: '1', 
            title: 'Classic Margherita Pizza', 
            image_url: 'https://via.placeholder.com/400x300?text=Pizza',
            source_url: '#'
        },
        { 
            id: '2', 
            title: 'Pepperoni Pizza', 
            image_url: 'https://via.placeholder.com/400x300?text=Pepperoni',
            source_url: '#'
        },
        { 
            id: '3', 
            title: 'Vegetarian Pizza', 
            image_url: 'https://via.placeholder.com/400x300?text=Vegetarian',
            source_url: '#'
        }
    ],
    'pasta': [
        { 
            id: '4', 
            title: 'Spaghetti Carbonara', 
            image_url: 'https://via.placeholder.com/400x300?text=Pasta',
            source_url: '#'
        },
        { 
            id: '5', 
            title: 'Penne Arrabbiata', 
            image_url: 'https://via.placeholder.com/400x300?text=Penne',
            source_url: '#'
        },
        {
            id: '6',
            title: 'Fettuccine Alfredo',
            image_url: 'https://via.placeholder.com/400x300?text=Alfredo',
            source_url: '#'
        }
    ],
    'salad': [
        { 
            id: '7', 
            title: 'Caesar Salad', 
            image_url: 'https://via.placeholder.com/400x300?text=Caesar',
            source_url: '#'
        },
        { 
            id: '8', 
            title: 'Greek Salad', 
            image_url: 'https://via.placeholder.com/400x300?text=Greek',
            source_url: '#'
        },
        { 
            id: '9', 
            title: 'Caprese Salad', 
            image_url: 'https://via.placeholder.com/400x300?text=Caprese',
            source_url: '#'
        }
    ]
};

let recipes = [];
let mealPlan = [];
let ratings = JSON.parse(localStorage.getItem('recipeRatings')) || {};

// Function to handle API requests
async function fetchRecipes(query = 'pizza') {
    const row = document.getElementById('ROW');
    if (!row) return;
    
    const loader = document.createElement('div');
    loader.className = 'text-center my-5';
    loader.innerHTML = `
        <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-2">Loading recipes...</p>
    `;
    
    row.innerHTML = '';
    row.appendChild(loader);
    
    // Try to fetch from API first
    try {
        const response = await fetch(`${API_URL}?search=${encodeURIComponent(query)}`);
        
        if (response.ok) {
            const data = await response.json();
            if (data.data?.recipes?.length > 0) {
                displayRecipes(data.data.recipes);
                return;
            }
        }
        throw new Error('API request failed');
    } catch (error) {
        console.warn('API request failed, using fallback data:', error);
        
        // If API fails, use fallback data
        try {
            const fallbackKey = Object.keys(FALLBACK_RECIPES).find(key => 
                query.toLowerCase().includes(key)
            ) || 'pizza';
            
            const fallbackData = FALLBACK_RECIPES[fallbackKey] || Object.values(FALLBACK_RECIPES)[0];
            displayRecipes(fallbackData);
            
            // Show info message
            const infoDiv = document.createElement('div');
            infoDiv.className = 'col-12 mb-3';
            infoDiv.innerHTML = `
                <div class="alert alert-info d-flex align-items-center" role="alert">
                    <i class="fas fa-info-circle me-2"></i>
                    <div>Showing sample data. The recipe API is currently unavailable.</div>
                </div>
            `;
            row.prepend(infoDiv);
            return;
        } catch (fallbackError) {
            console.error('Fallback data error:', fallbackError);
        }
        
        // If fallback also fails, show error message
        row.innerHTML = `
            <div class="col-12 text-center my-5">
                <i class="fas fa-exclamation-triangle text-warning mb-3" style="font-size: 3rem;"></i>
                <h4>Unable to load recipes</h4>
                <p class="text-muted">Please check your internet connection and try again later.</p>
                <button class="btn btn-primary mt-2" onclick="fetchRecipes('${query}')">
                    <i class="fas fa-sync-alt me-1"></i> Try Again
                </button>
            </div>
        `;
    }
}

// Function to display recipes
function displayRecipes(recipes) {
    const container = document.getElementById('ROW');
    if (!container) return;
    
    if (!recipes || recipes.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center py-5">
                <h4>No recipes available at the moment</h4>
            </div>`;
        return;
    }

    let html = '';
    recipes.forEach(recipe => {
        html += `
        <div class="col-md-4 col-sm-6 mb-4">
            <div class="card h-100">
                <img src="${recipe.image_url || 'https://via.placeholder.com/400x300?text=No+Image'}" 
                     class="card-img-top" 
                     alt="${recipe.title}"
                     onerror="this.src='https://via.placeholder.com/400x300?text=صورة+غير+متاحة'">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${recipe.title || 'Untitled Recipe'}</h5>
                    <p class="card-text flex-grow-1">
                        <small class="text-muted">
                            <i class="fas fa-utensils me-1"></i> ${recipe.publisher || 'Unknown Source'}
                        </small>
                    </p>
                    <div class="d-flex justify-content-between align-items-center">
                        <a href="${recipe.source_url || '#'}" 
                           class="btn btn-primary btn-sm" 
                           target="_blank"
                           ${!recipe.source_url ? 'disabled' : ''}>
                            <i class="fas fa-book-open me-1"></i> View Recipe
                        </a>
                        <div class="rating" data-recipe-id="${recipe.id}">
                            ${Array(5).fill('').map((_, i) => 
                                `<i class="fas fa-star${i < Math.floor(getRating(recipe.id)) ? ' text-warning' : ''}" 
                                   data-rating="${i + 1}" 
                                   style="cursor: pointer; font-size: 0.9rem;"></i>`
                            ).join('')}
                            <small class="ms-1">${getRating(recipe.id)}</small>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
    });
    
    container.innerHTML = html;
}

// Function to generate a random rating (for demo purposes)
function generateRandomRating() {
    return (Math.random() * 4 + 1).toFixed(1); // Random rating between 1.0 and 5.0
}

// Function to save rating
function saveRating(recipeId, rating) {
    ratings[recipeId] = rating;
    localStorage.setItem('recipeRatings', JSON.stringify(ratings));
    return rating;
}

// Function to get rating
function getRating(recipeId) {
    return ratings[recipeId] || generateRandomRating();
}

// Function to generate weekly meal plan
async function generateMealPlan() {
    const mealPlanContainer = document.getElementById('weeklyMealPlan');
    if (!mealPlanContainer) return;
    
    mealPlanContainer.innerHTML = '<tr><td colspan="4" class="text-center">Generating meal plan...</td></tr>';
    
    try {
        // Clear previous meal plan
        mealPlan = [];
        
        // For each day of the week
        let mealPlanHTML = '';
        for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
            const dayName = WEEK_DAYS[dayIndex];
            const dayMeals = {};
            
            // For each meal type (breakfast, lunch, dinner)
            const mealPromises = WEEKLY_MEAL_TYPES.map(async (mealType) => {
                try {
                    const query = mealType === 'breakfast' ? 'pancake' : mealType;
                    const response = await fetch(`${API_URL}?search=${encodeURIComponent(query)}`);
                    
                    if (response.ok) {
                        const data = await response.json();
                        if (data.data?.recipes?.length > 0) {
                            const randomIndex = Math.floor(Math.random() * Math.min(5, data.data.recipes.length));
                            dayMeals[mealType] = data.data.recipes[randomIndex];
                            return;
                        }
                    }
                    
                    // If API call fails, use fallback data
                    const fallbackKey = Object.keys(FALLBACK_RECIPES).find(key => 
                        query.toLowerCase().includes(key)
                    ) || 'pizza';
                    
                    const fallbackRecipes = FALLBACK_RECIPES[fallbackKey] || Object.values(FALLBACK_RECIPES)[0];
                    const randomIndex = Math.floor(Math.random() * fallbackRecipes.length);
                    dayMeals[mealType] = fallbackRecipes[randomIndex];
                    
                } catch (error) {
                    console.warn(`Error fetching ${mealType} recipes:`, error);
                    // Use fallback data if API fails
                    const fallbackKey = Object.keys(FALLBACK_RECIPES).find(key => 
                        mealType === 'breakfast' ? 'pizza' : mealType
                    ) || 'pizza';
                    
                    const fallbackRecipes = FALLBACK_RECIPES[fallbackKey] || Object.values(FALLBACK_RECIPES)[0];
                    const randomIndex = Math.floor(Math.random() * fallbackRecipes.length);
                    dayMeals[mealType] = fallbackRecipes[randomIndex];
                }
            });
            
            await Promise.all(mealPromises);
            mealPlan.push({ day: dayName, meals: dayMeals });
            
            // Add row for this day
            mealPlanHTML += `
                <tr>
                    <td><strong>${dayName}</strong></td>
                    ${WEEKLY_MEAL_TYPES.map(type => 
                        dayMeals[type] ? 
                            `<td class="meal-item" data-recipe-id="${dayMeals[type].id}">
                                <div class="d-flex justify-content-between align-items-center">
                                    <span>${dayMeals[type].title}</span>
                                    <div class="rating" data-recipe-id="${dayMeals[type].id}">
                                        ${Array(5).fill('').map((_, i) => 
                                            `<i class="fas fa-star${i < Math.floor(getRating(dayMeals[type].id)) ? ' text-warning' : ''}" 
                                               data-rating="${i + 1}" 
                                               style="cursor: pointer;"></i>`
                                        ).join('')}
                                        <small class="ms-1">${getRating(dayMeals[type].id)}</small>
                                    </div>
                                </div>
                            </td>` : 
                            `<td class="text-muted">Not planned</td>`
                    ).join('')}
                </tr>`;
        }
        
        mealPlanContainer.innerHTML = mealPlanHTML;
        
        // Add event listeners to rating stars
        document.querySelectorAll('.rating i').forEach(star => {
            star.addEventListener('click', function() {
                const recipeId = this.closest('.rating').getAttribute('data-recipe-id');
                const rating = parseInt(this.getAttribute('data-rating'));
                const stars = this.parentElement.querySelectorAll('i');
                
                // Update UI
                stars.forEach((s, i) => {
                    s.classList.toggle('text-warning', i < rating);
                });
                
                // Update rating display
                const ratingDisplay = this.parentElement.querySelector('small');
                if (ratingDisplay) {
                    const newRating = saveRating(recipeId, rating);
                    ratingDisplay.textContent = newRating;
                }
            });
        });
        
    } catch (error) {
        console.error('Error generating meal plan:', error);
        mealPlanContainer.innerHTML = `
            <tr>
                <td colspan="4" class="text-center">
                    <div class="alert alert-warning">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        Unable to generate meal plan. Using sample data instead.
                    </div>
                </td>
            </tr>
        `;
        
        // Show fallback meal plan
        const fallbackMealPlan = [
            { day: 'Monday', meals: { breakfast: FALLBACK_RECIPES.pizza[0], lunch: FALLBACK_RECIPES.pasta[0], dinner: FALLBACK_RECIPES.salad[0] } },
            { day: 'Tuesday', meals: { breakfast: FALLBACK_RECIPES.pasta[1], lunch: FALLBACK_RECIPES.salad[1], dinner: FALLBACK_RECIPES.pizza[1] } },
            { day: 'Wednesday', meals: { breakfast: FALLBACK_RECIPES.salad[2], lunch: FALLBACK_RECIPES.pizza[0], dinner: FALLBACK_RECIPES.pasta[2] } },
            { day: 'Thursday', meals: { breakfast: FALLBACK_RECIPES.pizza[1], lunch: FALLBACK_RECIPES.pasta[1], dinner: FALLBACK_RECIPES.salad[0] } },
            { day: 'Friday', meals: { breakfast: FALLBACK_RECIPES.pasta[2], lunch: FALLBACK_RECIPES.salad[1], dinner: FALLBACK_RECIPES.pizza[2] } },
            { day: 'Saturday', meals: { breakfast: FALLBACK_RECIPES.salad[0], lunch: FALLBACK_RECIPES.pizza[0], dinner: FALLBACK_RECIPES.pasta[1] } },
            { day: 'Sunday', meals: { breakfast: FALLBACK_RECIPES.pizza[2], lunch: FALLBACK_RECIPES.pasta[0], dinner: FALLBACK_RECIPES.salad[2] } }
        ];
        
        const fallbackHTML = fallbackMealPlan.map(day => `
            <tr>
                <td><strong>${day.day}</strong></td>
                ${WEEKLY_MEAL_TYPES.map(type => 
                    day.meals[type] ? 
                        `<td class="meal-item" data-recipe-id="${day.meals[type].id}">
                            <div class="d-flex justify-content-between align-items-center">
                                <span>${day.meals[type].title}</span>
                                <div class="rating" data-recipe-id="${day.meals[type].id}">
                                    ${Array(5).fill('').map((_, i) => 
                                        `<i class="fas fa-star${i < Math.floor(getRating(day.meals[type].id)) ? ' text-warning' : ''}" 
                                           data-rating="${i + 1}" 
                                           style="cursor: pointer;"></i>`
                                    ).join('')}
                                    <small class="ms-1">${getRating(day.meals[type].id)}</small>
                                </div>
                            </div>
                        </td>` : 
                        `<td class="text-muted">Not planned</td>`
                ).join('')}
            </tr>
        `).join('');
        
        mealPlanContainer.innerHTML = fallbackHTML;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initial fetch
    fetchRecipes('pizza');

    // Handle navigation clicks
    const navLinks = document.querySelectorAll('#mainNav .nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all nav links
            navLinks.forEach(l => l.classList.remove('active'));
            // Add active class to clicked link
            this.classList.add('active');
            
            // Get the category from data attribute
            const category = this.getAttribute('data-category');
            if (category) {
                fetchRecipes(category);
            }
        });
    });

    // Generate initial meal plan
    generateMealPlan();
  
    // Add event listener for generate meal plan button
    const generateBtn = document.getElementById('generateMealPlan');
    if (generateBtn) {
        generateBtn.addEventListener('click', generateMealPlan);
    }
  
    // Search functionality
    const searchForm = document.querySelector('.input-group');
    if (searchForm) {
        const searchInput = searchForm.querySelector('input');
        const searchButton = searchForm.querySelector('button');

        searchButton.addEventListener('click', function() {
            if (searchInput.value.trim() !== '') {
                // Remove active class from nav links when searching
                navLinks.forEach(link => link.classList.remove('active'));
                fetchRecipes(searchInput.value.trim());
            }
        });

        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' && searchInput.value.trim() !== '') {
                e.preventDefault();
                // Remove active class from nav links when searching
                navLinks.forEach(link => link.classList.remove('active'));
                fetchRecipes(searchInput.value.trim());
            }
        });
    }
});
