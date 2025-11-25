document.addEventListener("DOMContentLoaded", () => {
	
	// Get items from local storage. If there isn't anything there, fetch from the server.
	let item_string = localStorage.getItem("proj2_items");
	if (item_string) {
		dataLoaded();
	} else {
		const urlItems = "https://gist.githubusercontent.com/rconnolly/d37a491b50203d66d043c26f33dbd798/raw/37b5b68c527ddbe824eaed12073d266d5455432a/clothing-compact.json";
		
		fetch(urlItems)
		.then(response => response.json())
		.then(data => {
			localStorage.setItem("proj2_items", JSON.stringify(data))
			item_string = JSON.stringify(data);
			dataLoaded();
		})
	}

	// Once data has been loaded, do everything
	function dataLoaded() {
		// Important element nodes 
		const main = document.querySelector("main");
		const nav = document.querySelector("nav");
		const headCart = document.querySelector("#head_cart");
		const headCartCount = document.querySelector("#head_cart_count");
		
		// Templates
		const tempHome = document.querySelector("#temp_home");
		const tempGender = document.querySelector("#temp_gender");
		const tempGenderItem = document.querySelector("#temp_gender_item");
		const tempBrowse = document.querySelector("#temp_browse");
		const tempBrowseResult = document.querySelector("#temp_browse_result");
		const tempBrowseFilter = document.querySelector("#temp_browse_filter");
		const tempSingle = document.querySelector("#temp_single");
		const tempCart = document.querySelector("#temp_cart");
		const tempCartHeader = document.querySelector("#temp_cart_header");
		const tempCartRow = document.querySelector("#temp_cart_row");
		
		// Parse item string into an array
		const items = JSON.parse(item_string);
		
		// Get the cart from main memory, or initialize it as nothing
		let cartString = localStorage.getItem("proj2_cart");
		let cartCount = Number(localStorage.getItem("proj2_cart_count"));
		if (! cartString) {cartString = JSON.stringify([]); cartCount = 0}
		const cart = JSON.parse(cartString);
		
		// Cart alert only appears if there are items in the cart
		if (cartCount > 0) {
			headCartCount.classList.remove("hidden");
			headCartCount.textContent = cartCount;
		}
		
		// For filtering, get all the categories, specify some specific sizes, and get all colors with 3 or more hits
		const categories = getCategories();
		const sizes = ["XS", "S", "M", "L", "XL"];
		const colors = getColors().filter(c => c.count >= 3);
		
		// Shipping costs
		const shippingCosts = [[10, 15, 20], [25, 25, 30], [35, 35, 50]];
		
		// What is the current filter applied for each department?
		let filterGender = "";
		let filterCategory = "";
		let filterSize = "";
		let filterColor = "";
		
		// Default sorting is by most sales
		let sortKind = "most";
		
		// load the home page
		loadPage("home");
		
		// Navigation click event; load page or open about
		nav.addEventListener("click", (e)=>{ 
			if (e.target.nodeName == "SPAN") {
				if (e.target.dataset.id == "about") {
					showAbout();
				} else {
					loadPage(e.target.dataset.id);
				}
			}
		})
		
		// Open cart by clicking cart
		headCart.addEventListener("click", (e)=>{
			loadPage("cart");
		})
		
		// Cart item constructor
		function cartItem(id, name, size, color, price, quantity) {
			this.id = id;
			this.name = name;
			this.size = size;
			this.color = color;
			this.price = price;
			this.quantity = quantity;
			this.subtotal = price * quantity;
		}
		
		// Load page based on id; if not home, womens, mens, browse, or cart, attempts to load single product page
		function loadPage(id) {
			main.innerHTML = "";
			if (id == "home") {
				const page = tempHome.content.cloneNode(true);
				main.appendChild(page);
			} else if (id == "womens" || id == "mens") {
				const page = tempGender.content.cloneNode(true);
				populateGender(id, page);
				main.appendChild(page);
			} else if (id == "browse") {
				const page = tempBrowse.content.cloneNode(true);
				populateBrowse(page);
				refreshBrowse(page);
				main.appendChild(page);
				// Load filters without changing any
				selectFilter("");
			} else if (id == "cart") {
				const page = tempCart.content.cloneNode(true);
				populateCart(page);
				refreshCart(page);
				main.appendChild(page);
			} else {
				const page = tempSingle.content.cloneNode(true);
				populateSingle(id, page);
				main.appendChild(page);
			}
		}
		
		// Gets all the categories and which genders has items with those categories
		function getCategories(gender) {
			const categories = [];
			for (i of items) {
				let c = categories.find(c => c.name == i.category)
				if (! c) {
					categories.push({name: i.category, womens: false, mens: false});
					c = categories.find(c => c.name == i.category);
				}
				if (i.gender == "womens") {
					c.womens = true;
				} else {
					c.mens = true;
				}
			}
			return categories;
		}
		
		// Get every color from every item (each only has one in this dataset, but is still in an array)
		function getColors() {
			const colors = [];
			for (i of items) {
				const match = colors.find(c => c.name == i.color[0].name);
				if (! match) {
					colors.push(i.color[0]);
					colors[colors.length - 1].count = 1;
				} else {
					match.count += 1;
				}
			}
			// Sort the colors from most to least common
			colors.sort(colorSort);
			return colors;
		}
		
		// Set up the Women's/Men's pages, including image, text, and categories
		function populateGender(gender, page) {
			for (c of categories) {
				if ((gender == "womens" && c.womens) || (gender == "mens" && c.mens)) {
					const item = temp_gender_item.content.cloneNode(true);
					item.querySelector("img").src = "data/categories/" + c.name + ".png";
					item.querySelector("img").alt = c.name;
					item.querySelector("img").dataset.id = c.name;
					
					item.querySelector("p").textContent = c.name;
					item.querySelector("p").dataset.id = c.name;
					page.querySelector("#cat_gal").appendChild(item);
				}
			}
			
			const banner = page.querySelector("#image_banner");
			banner.classList.add(gender);
			
			if (gender == "womens") {
				
				banner.querySelector("h1").textContent = "Women's Department";
				banner.querySelector("div").textContent = "Clothes that'll make you go \"Wow, those clothes are really great!\"";
			} else {
				banner.querySelector("h1").textContent = "Men's Department";
				banner.querySelector("div").textContent = "They exist, for sure.";
			}
			
			page.querySelector("#cat_gal").addEventListener("click", (e)=>{
				if (e.target.nodeName == "IMG" || e.target.nodeName == "P") {
					filterGender = gender;
					filterCategory = e.target.dataset.id;
					loadPage("browse");
				}
			})
		}
		
		// Set up the browsing page with the filters 
		function populateBrowse(page) {
			const bar = page.querySelector("#browse_bar");
			const barCategory = page.querySelector("#bar_category");
			const barColor = page.querySelector("#bar_color");
			const sortMenu = page.querySelector("select");
			const results = page.querySelector("#browse_results");
			
			barCategory.innerHTML = "";
			for (c of categories) {
				const li = document.createElement("li");
				li.textContent = c.name;
				li.dataset.name = "category";
				li.dataset.id = c.name;
				barCategory.appendChild(li);
			}
			
			barColor.innerHTML = "";
			for (c of colors) {
				const li = document.createElement("li");
				li.textContent = c.name;
				li.dataset.name = "color";
				li.dataset.id = c.name;
				barColor.appendChild(li);
			}
			
			// Click a filter to activate it
			bar.addEventListener("click", (e)=> {
				if (e.target.nodeName == "LI") {
					selectFilter(e.target);
				}
			})
			
			// Change sorting method
			sortMenu.addEventListener("change", (e)=> {
				sortKind = e.target.value;
				refreshBrowse(document);
			})
			
			// Clicking on a product; either sends user to the single page or adds to cart
			results.addEventListener("click", (e)=> {
				if (e.target.classList.contains("browse_result_atc")) {
					const itemDefaults = items.find(i => i.id == e.target.dataset.id);
					addItemToCart(e.target.dataset.id, itemDefaults.sizes[0], itemDefaults.color[0].name, 1);
				} else if (e.target.dataset.id) {
					loadPage(e.target.dataset.id);
				}
			})
			
		}
		
		// Constructs single product page 
		function populateSingle(id, page) {
			const item = items.find(i => i.id == id);
			
			const desc = page.querySelector("#single_desc");
			const sizes = page.querySelector("#single_sizes");
			const colors = page.querySelector("#single_colors");
			const options = page.querySelector("form");
			const relatedItems = page.querySelector("#single_related");
			
			let gender = "";
			if (item.gender == "womens") {
				gender = "Women"
			} else {
				gender = "Men"
			}
			
			page.querySelector("#single_breadcrumbs").textContent = "Home > " + gender + " > " + item.category + " > " + item.name;
			
			for (i of page.querySelectorAll("#single_images img")) {
				i.src = "data/items/" + item.category + ".png";
				i.alt = item.category;
			}
			
			desc.querySelector("#single_name").textContent = item.name;
			desc.querySelector(".price").textContent = "$" + item.price.toFixed(2);
			desc.querySelector("p").textContent = item.description;
			desc.querySelector(".material").textContent += " " + item.material;
			
			for (s of item.sizes) {
				const sizeOption = temp_single_size.content.cloneNode(true);
				sizeOption.querySelector("span").textContent = s;
				sizeOption.querySelector("input").value = s;
				sizes.appendChild(sizeOption);
			}
			for (c of item.color) {
				const colorOption = temp_single_color.content.cloneNode(true);
				colorOption.querySelector("input").value = c.name;
				colorOption.querySelector("span").style.backgroundColor = c.hex;

				colors.appendChild(colorOption);
			}
			
			for (rel of items.filter(r => r.gender == item.gender && r.category == item.category && r.id != item.id).slice(0,4)) {
				const relItem = temp_browse_result.content.cloneNode(true);
				relItem.querySelector(".browse_result_img").src = "data/items/" + rel.category + ".png";
				relItem.querySelector(".browse_result_img").alt = rel.category;
				relItem.querySelector(".browse_result_name").textContent = rel.name;
				relItem.querySelector(".browse_result_price").textContent = "$" + rel.price.toFixed(2);
				for (d of relItem.querySelectorAll("div, img")) {
					d.dataset.id = rel.id;
				}
				
				relatedItems.appendChild(relItem);
			}
			
			// Add to cart, only if all fields are selected
			desc.querySelector("button").addEventListener("click", (e)=> {
				e.preventDefault();
				const sizeChosen = options.elements["size"];
				const colorChosen = options.elements["color"];
				const quantity = options.querySelector("#quantity_choice");
				if (sizeChosen.value && colorChosen.value && quantity.value > 0) {
					addItemToCart(item.id, sizeChosen.value, colorChosen.value, Number(quantity.value));
					quantity.value = "";
				}
			})
			
			// Related items are ones in the same category and gender. Max 4, can be less
			relatedItems.addEventListener("click", (e)=> {
				if (e.target.classList.contains("browse_result_atc")) {
					const itemDefaults = items.find(i => i.id == e.target.dataset.id);
					addItemToCart(e.target.dataset.id, itemDefaults.sizes[0], itemDefaults.color[0].name, 1);
				} else if (e.target.dataset.id) {
					loadPage(e.target.dataset.id);
				}
			})
		}
		
		// Mostly sets up events for the cart
		function populateCart(page) {
			const cartTable = page.querySelector("#cart_table");
			const shipSpeed = page.querySelector("#ship_speed");
			const shipLoc = page.querySelector("#ship_loc");
			const checkoutButton = page.querySelector("#checkout");
			
			// Remove item button
			cartTable.addEventListener("click",(e)=>{
				if (e.target.classList.contains("cart_remove")) {
					removeItemFromCart(e.target.dataset.id, e.target.dataset.size, e.target.dataset.color);
					refreshCart(document);
				}
			})
			
			// Checkout
			checkoutButton.addEventListener("click", (e)=>{
				checkout(e);
			});
			
			// Changing shipping option
			shipSpeed.addEventListener("change", (e)=>{
				refreshCart(document);
			});
			
			shipLoc.addEventListener("change", (e)=>{
				refreshCart(document);
			});
		}
		
		// Rebuilds the cart and calculates all costs
		function refreshCart(page) {
			const cartTable = page.querySelector("#cart_table");
			const cartTableHeader = temp_cart_header.content.cloneNode(true);
			const shipSpeed = page.querySelector("#ship_speed");
			const shipLoc = page.querySelector("#ship_loc");
			const checkout = page.querySelector("#checkout");
			
			let merchCost = 0;
			let shipCost = 0;
			let taxCost = 0;
			let totalCost = 0;
			
			cartTable.innerHTML = "";
			cartTable.appendChild(cartTableHeader);
			for (i of cart) {
				merchCost += i.subtotal;
				const row = temp_cart_row.content.cloneNode(true);
				row.querySelector(".cart_remove").dataset.id = i.id;
				row.querySelector(".cart_remove").dataset.size = i.size;
				row.querySelector(".cart_remove").dataset.color = i.color.name;
				row.querySelector(".cart_item img").src = "data/items/" + items.find(item => item.id == i.id).category + ".png";
				row.querySelector(".cart_item img").alt = items.find(item => item.id == i.id).category;
				row.querySelector(".cart_item p").textContent = i.name;
				row.querySelector(".cart_size").textContent = i.size;
				row.querySelector(".cart_color div").style.backgroundColor = i.color.hex;
				row.querySelector(".cart_price").textContent = "$" + i.price.toFixed(2);
				row.querySelector(".cart_quantity").textContent = i.quantity;
				row.querySelector(".cart_subtotal").textContent = "$" + i.subtotal.toFixed(2);
				cartTable.appendChild(row);
			}
			if (cart.length == 0) {
				cartTable.textContent = "Your cart is empty!";
				headCartCount.classList.add("hidden");
				shipSpeed.disabled = true;
				shipLoc.disabled = true;
				checkout.disabled = true;
			}
			
			if (merchCost < 500 && merchCost > 0) {
				shipCost = shippingCosts[shipSpeed.value][shipLoc.value]
			}
			
			if (shipLoc.value == "0") {
				taxCost = merchCost * 0.05;
			}
			
			totalCost = merchCost + shipCost + taxCost;
			
			page.querySelector("#cart_summary_merch").textContent = "$" + merchCost.toFixed(2);
			page.querySelector("#cart_summary_ship").textContent = "$" + shipCost.toFixed(2);
			page.querySelector("#cart_summary_tax").textContent = "$" + taxCost.toFixed(2);
			page.querySelector("#cart_summary_total").textContent = "$" + totalCost.toFixed(2);
			
		}
		
		// Adds item to cart; differentiates by id, size, and color
		// Mulitples of the same product (id, size, color) are counted as multiple
		// in the total cart count (seen in the top right)
		function addItemToCart(id, size, color, quantity) {
			headCartCount.classList.remove("hidden");
			const itemInCart = cart.find(i => i.id == id && i.size == size && i.color.name == color);
			
			if (itemInCart) {
				itemInCart.quantity += quantity;
				itemInCart.subtotal += quantity * itemInCart.price;
			} else {
				const itemToAdd = items.find(i => i.id == id);
				const toCart = new cartItem(id, itemToAdd.name, size, itemToAdd.color.find(c => c.name == color), itemToAdd.price, quantity);
				cart.push(toCart);
				
			}
			snackbar(items.find(i => i.id == id).name + " added to cart!")
			cartCount += quantity;
			headCartCount.textContent = cartCount;
			localStorage.setItem("proj2_cart", JSON.stringify(cart))
			localStorage.setItem("proj2_cart_count", cartCount);
		}
		
		// Removes item from cart; leaves behind products of different sizes and colors
		function removeItemFromCart(id, size, color) {
			const itemInCart = cart.find(i => i.id == id && i.size == size && i.color.name == color);
			
			if (itemInCart) {
				cartCount -= itemInCart.quantity;
				cart.splice(cart.indexOf(itemInCart), 1);
				snackbar(itemInCart.name + " removed from cart");
				headCartCount.textContent = cartCount;
				localStorage.setItem("proj2_cart", JSON.stringify(cart))
				localStorage.setItem("proj2_cart_count", cartCount);
			}
		}
		
		// Swaps or toggles a filter; if no filter is supplied, this is skipped. Then, make all active filters appear as such
		function selectFilter(filter) {
			const filterDisplay = document.querySelector("#browse_filters");
			if (filter) {
				switch (filter.dataset.name) {
					case "gender":
						if (filterGender == filter.dataset.id) {
							filterGender = "";
						} else {
							filterGender = filter.dataset.id;
						}
					break;
					
					case "category":
						if (filterCategory == filter.dataset.id) {
							filterCategory = "";
						} else {
							filterCategory = filter.dataset.id;
						}
					break;
					
					case "size":
						if (filterSize == filter.dataset.id) {
							filterSize = "";
						} else {
							filterSize = filter.dataset.id;
						}
					break;
					
					case "color":
						if (filterColor == filter.dataset.id) {
							filterColor = "";
						} else {
							filterColor = filter.dataset.id;
						}
					break;
				}
			}
			
			filterDisplay.innerHTML = "";
			for (li of document.querySelectorAll("#browse_bar li")) {
				li.classList.remove("filter_active");
				if (li.dataset.id == filterGender || li.dataset.id == filterCategory || li.dataset.id == filterSize || li.dataset.id == filterColor) {
					li.classList.add("filter_active");
					const filterBox = temp_browse_filter.content.cloneNode(true);
					if (li.dataset.id == "womens") {
						filterBox.querySelector("div").textContent = "Womens";
					} else if (li.dataset.id == "mens") {
						filterBox.querySelector("div").textContent = "Mens";
					} else {
						filterBox.querySelector("div").textContent = li.dataset.id;
					}
					
					filterDisplay.appendChild(filterBox);
				}
			}
			
			refreshBrowse(main);
		}
		
		// Rebuild the browse page with new results or sorting 
		function refreshBrowse(page) {
			console.log(filterGender + filterCategory + filterSize + filterColor);
			const filteredItems = items.filter(i => 
				(filterGender == "" || i.gender == filterGender) &&
				(filterCategory == "" || i.category == filterCategory) &&
				(filterSize == "" || i.sizes.find(s => s == filterSize)) &&
				(filterColor == "" || i.color.find(c => c.name == filterColor)))
			
			switch (sortKind) {
				case "az":
					filteredItems.sort(alphaSort);
				break;
				case "cost_asc":
					filteredItems.sort(costSort);
				break;
				case "cost_dec":
					filteredItems.sort(costSort);
					filteredItems.reverse();
				break;
				case "most":
					filteredItems.sort(mostSort);
				break;
			}
			
			
			const results = page.querySelector("#browse_results");
			results.innerHTML = "";
			
			for (i of filteredItems) {
				const item = temp_browse_result.content.cloneNode(true);
				item.querySelector(".browse_result_img").src = "data/items/" + i.category + ".png";
				item.querySelector(".browse_result_img").alt = i.category;
				item.querySelector(".browse_result_name").textContent = i.name;
				item.querySelector(".browse_result_price").textContent = "$" + i.price.toFixed(2);
				for (d of item.querySelectorAll("div, img")) {
					d.dataset.id = i.id;
				}
				results.appendChild(item);
			}
			
			if (filteredItems.length == 0) {
				results.textContent = "No items match your filters!";
			}
		}
		
		// Checkout
		function checkout(e) {
			snackbar("Thank you for your purchase!");
			e.preventDefault();
			cart.splice(0);
			cartCount = 0;
			localStorage.setItem("proj2_cart", JSON.stringify(cart))
			localStorage.setItem("proj2_cart_count", cartCount);
			headCartCount.textContent = cartCount;
			headCartCount.classList.add("hidden");
			loadPage("home");
		}
		
		// Snackbar, from lab 9b
		function snackbar(message) {
			const bar = document.querySelector("#snackbar");
			bar.className = "visible";
			bar.textContent = message;
			setTimeout(()=> {
				bar.className = "hidden"
			}, 4000);
		}
		
		// Dialog, from lab 9b
		function showAbout() {
			const about = document.querySelector("#about");
			const closeButton = document.querySelector(".dialog_close");
			closeButton.addEventListener("click", (e)=>{about.classList.remove("visible");about.close()});
			about.classList.add("visible");
			about.showModal();
		}
		
		// Colors sorted by number of appearances
		function colorSort(a, b) {
			if (a.count > b.count) {
				return -1;
			} else if (a.count < b.count) {
				return 1;
			}
			return 0;
		}
		
		// Alphabetical sort,
		function alphaSort(a, b) {
			return a.name.localeCompare(b.name);
		}
		
		// Sort by price
		function costSort(a, b) {
			if (a.price < b.price) {
				return -1;
			} else if (a.price > b.price) {
				return 1;
			}
			return 0;
		}
		
		// Sort by most sales
		function mostSort(a, b) {
			if (a.sales.total > b.sales.total) {
				return -1;
			} else if (a.sales.total < b.sales.total) {
				return 1;
			}
			return 0;
		}
	}
	
	

})
