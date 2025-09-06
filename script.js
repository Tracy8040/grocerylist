const h1El = document.querySelector("h1");
const inputContainer = document.querySelector(".input-container")
const addBtnContainer = document.querySelector(".add-btn-container")
const itemEl = document.querySelector("#item")
const priceEl = document.querySelector("#price")
const quantityEl = document.querySelector("#quantity")
const storeEl = document.querySelector("#store")
const aisleEl = document.querySelector("#aisle")
const groupEl = document.querySelector("#group")
const display = document.querySelector("#display-list")
const addItemBtn = document.querySelector("#add-item-btn");
const totalEl = document.getElementById("estimated-total");

//side buttons
const groceryListBtn = document.getElementById("view-user-list");
const shoppingListBtn = document.getElementById("view-shopping-list");
const selectAllBtn = document.getElementById("select-all");
const deselectAllBtn = document.getElementById("deselect-all");
const hiddenItemsBtn = document.getElementById("view-hidden-items");
const trashItemsBtn = document.getElementById("view-trash-items");
const printBtn = document.getElementById("print");

//search module
const searchBtn = document.getElementById('search-btn');
const searchModal = document.getElementById('search-modal');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');


let groceryList = []
let currentEditId = null;
let currentRenderView = "grocery"; //keeps user on same renderList after updating view. grocery, shopping, hidden, or trashBin

//get grocery list from local storage
const savedList = localStorage.getItem("groceryList");

if (savedList) {
  groceryList = JSON.parse(savedList);
  renderList();
}


function addItemToList() {
  const item = itemEl.value.trim()
  const price = priceEl.value.trim()
  const quantity = 1;
  const store = storeEl.value.trim()
  const aisle = aisleEl.value.trim()
  const group = groupEl.value.trim()
  let status = "active"; // Options are 'active' for grocery and shopping, hidden and trashBin
  let shopping = false; // true when user is ready to buy this item
  
  //skip empty item names
  if (!item) {
    alert('Must enter an item name')
    return
  }

  //check if item is already on the list
  const exists = groceryList.some(g => g.item.toLowerCase() === item.toLowerCase())
  if (exists) {
    alert(`${item} is already on the list.`)
    return
  }
  
  let groceryItem = {
    id: Math.floor(Math.random() * 1000000),
    item,
    quantity,
    price,
    store,
    aisle,
    group,
    status,
    shopping
  }
  
  groceryList.push(groceryItem)

  //sort grocery list by aisle, remove any alpha characters before sorting the numbers
  groceryList.sort((a, b) => {
    const numA = parseInt(a.aisle.replace(/[^\d]/g, "")) || 0;
    const numB = parseInt(b.aisle.replace(/[^\d]/g, "")) || 0;

    if (numA !== numB) {
      return numA - numB; //sort by aisle number first
    }

    // if aisles are equal, sort alphab. by item name
    return a.item.localeCompare(b.item);    
  });

  console.log(groceryList, groceryItem)

  saveList();  
  renderList(groceryItem.id); 
  // After animation, re-render without newId to prevent double animation
  setTimeout(() => {
    renderList(); // no newId, so no animation
  }, 2500); // adjust to match your animation duration

}

function clearOldItems() {
  display.innerHTML = "";
  itemEl.value = "";
  priceEl.value = "";
  aisleEl.value = "";
  groupEl.value = "";
  itemEl.focus();
}

function saveList() {
  localStorage.setItem("groceryList", JSON.stringify(groceryList));
}

function deleteItem(id) {
  const element = document.getElementById(id);
  if (element) {
    element.classList.add("fade-out");
  }

  setTimeout(() => {
    const targetItem = groceryList.find(item => item.id === id);

    if (!targetItem) return;

    const currentStatus = targetItem.status; // this variable is so only one renderList call is needed
    const currentShopping = targetItem.shopping;
    const currentitem = targetItem.item;

    if (targetItem.status !== "trashBin") {
      // Update status to trashBin
      groceryList = groceryList.map(item =>
        item.id === id ? { ...item, status: "trashBin" } : item
      );
    } else {
      // Remove item entirely
      groceryList = groceryList.filter(item => item.id !== id);
    }
    
    saveList();
    
    // this if statement keeps user on same renderList after updating view. grocery, shopping, hidden, or trash
    if (currentRenderView === 'shopping') {
       renderList(null, groceryList.filter(item => item.shopping && item.status === "active"));
    } else {
      renderList(null, groceryList.filter(item => item.status === currentStatus), false);
    }
    console.log(`item: ${currentitem}, shopping: ${currentShopping}, viewOnShopping: ${currentRenderView}, status: ${currentStatus}`)
    
  }, 600); // Match CSS transition duration
}

function createDeleteAllBtn() {
  const deleteAllBtn = document.createElement('button');
  deleteAllBtn.textContent = 'Delete All';
  deleteAllBtn.className = 'delete-all-btn';
  //deleteAllBtn.style.margin = '10px';
  deleteAllBtn.style.alignSelf = 'flex-start'; // optional for flex containers
  
  deleteAllBtn.addEventListener('click', () => {
    const trashItems = document.querySelectorAll('.list-item'); // adjust selector as needed

    trashItems.forEach((item, index) => {
      item.classList.add('explode');
      // stagger effect for drama
      item.style.animationDelay = `${index * 100}ms`;
    });

    // Wait for animation to finish before updating list
    setTimeout(() => {
      groceryList = groceryList.filter(item => item.status !== 'trashBin');// Remove all items with status "trashBin"
      saveList();
      renderList(null, groceryList.filter(item => item.status === "trashBin"), false); // re-render after deletion
    }, 2600); // total delay
  });
  
  display.appendChild(deleteAllBtn);  
}



function renderList(newId = null, list = groceryList.filter(item => item.status === "active"), showHidden = false) {
  clearOldItems();
  
  //create a delete all btn for the trashBin render
  if (currentRenderView === 'trashBin') {
    createDeleteAllBtn();
  }
  
  const groupedByAisle = groupItemsByAisle(list) 

  for (const aisle in groupedByAisle) {
    const aisleHeader = document.createElement("h3");
    aisleHeader.className = "aisleH3";
    aisleHeader.textContent = `Aisle ${aisle}`;
    aisleHeader.style.marginLeft = "3px";
    display.appendChild(aisleHeader);

    groupedByAisle[aisle]
      .sort((a, b) => a.item.localeCompare(b.item)) //item sort withing aisle
      .forEach(({ id, item, store, aisle, price, group, shopping, status }) => {        
        const listItem = document.createElement('p')
        listItem.className = "list-item";
        listItem.id = id;
        listItem.item = item;
        listItem.store = store;
        listItem.aisle = aisle;
        listItem.group = group;
        listItem.price = price;
        listItem.status = status;
        
        const itemSpan = document.createElement('span');
        itemSpan.className = "item-span";
        if (currentRenderView === 'hidden' || currentRenderView === 'trashBin') {
          itemSpan.style.paddingLeft = '10px';
        }
        if (price) {
          itemSpan.textContent = `${item} – $${price}`          
        } else {          
          itemSpan.textContent = `${item}`
        }

        itemSpan.className = "item-text";
        itemSpan.dataset.clickable = "true";        
        listItem.appendChild(itemSpan); 
        
        //create a quantity box, make visible only for grocery and shopping renders
        const { wrapper, quantityInput, qtyLabel } = createQuantityBox(id, shopping);
         if (currentRenderView === 'grocery' || currentRenderView === 'shopping') {
          listItem.prepend(wrapper);
          }

        //create a checkbox
        if (currentRenderView === 'grocery' || currentRenderView === 'shopping') {
          const checkbox = createCheckbox(id, shopping, quantityInput, qtyLabel);
          listItem.prepend(checkbox);
        }
        
        //create a hide/show button
        if (currentRenderView === 'grocery' || currentRenderView === 'hidden' || currentRenderView === 'trashBin') {
          const toggleBtn = createHideShowButton(id, status, listItem, showHidden);
          listItem.appendChild(toggleBtn);  
        }
        
        //create a red "x" delete button 
        if (currentRenderView !== 'shopping') {
          const deleteBtn = createDeleteButton(id);
          listItem.appendChild(deleteBtn);
        }

        listItem.addEventListener('click', (e) => {
          if (e.target.dataset.clickable === "true") {
            currentEditId = id; // capture the id of the clicked item

            const itemData = groceryList.find(i => i.id === currentEditId);
            if (!itemData) return;

            // Populate modal fields
            document.querySelector("#currentId").innerHTML = `Edit Item: ${currentEditId}`;
            document.getElementById('edit-item-name').value = itemData.item;
            document.getElementById('edit-item-store').value = itemData.store;
            document.getElementById('edit-item-aisle').value = itemData.aisle;
            document.getElementById('edit-item-group').value = itemData.group;
            document.getElementById('edit-item-price').value = itemData.price;
            document.getElementById('edit-item-qty').value = itemData.quantity;

            // Show modal
            const modal = document.getElementById('edit-modal');
            modal.classList.remove('hidden');
          }
        });
        
          
        //display.appendChild(listItem);        
        
        const wrapperDiv = document.createElement("div");
        wrapperDiv.className = "list-item-wrapper";

        listItem.classList.add("flip-toggle");
        wrapperDiv.appendChild(listItem);
        display.appendChild(wrapperDiv);

        // animations
        if (id === newId) {
          listItem.classList.add("bounce-in"); //slide-in");
          
          // Wait for slide-in to finish (say, 400ms), then apply highlight
          setTimeout(() => {
            listItem.classList.add("highlight");
            
            // Then remove highlight after its own duration
            setTimeout(() => {
              listItem.classList.remove("highlight");
            }, 9000); // adjust to your highlight duration
          }, 800); // match slide-in animation length
        }
       
      });

    }
  
    if (totalEl) {
    totalEl.textContent = `Estimated Total: $${calculateEstimatedTotal(list)}`;
  }        
}

function createQuantityBox(id, shopping) {
  const wrapper = document.createElement("div");
  wrapper.className = "input-wrapper";

  const qtyLabel = document.createElement("span");
  qtyLabel.className = "qty-label";
  qtyLabel.textContent = shopping ? "Qty:" : "";

  const quantityInput = document.createElement("input");
  quantityInput.classList.add("quantity-input");
  quantityInput.type = "number";
  quantityInput.min = "1";
  quantityInput.step = "1";
  quantityInput.value = groceryList.find(i => i.id === id)?.quantity || 1;
  quantityInput.style.width = "40px";
  quantityInput.style.marginLeft = "8px";
  quantityInput.style.marginRight = "8px";
  quantityInput.style.display = shopping ? "inline-block" : "none";

  quantityInput.addEventListener("input", () => {
    const item = groceryList.find(i => i.id === id);
    if (item) {
      item.quantity = parseFloat(quantityInput.value) || 1;
      calculateEstimatedTotal(groceryList);
      if (totalEl) {
        totalEl.textContent = `Estimated Total: $${calculateEstimatedTotal(groceryList)}`;
      }
      saveList();
      console.log(`Updated quantity for ${item.item}: ${item.quantity}`);
    }
  });

  wrapper.appendChild(qtyLabel);
  wrapper.appendChild(quantityInput);

  return { wrapper, quantityInput, qtyLabel };
}

function createCheckbox(id, shopping, quantityInput, qtyLabel) {
  const checkbox = document.createElement("input");
  checkbox.className = "shopping-checkbox";
  checkbox.type = "checkbox";
  checkbox.checked = shopping; //reflect current state
  checkbox.style.marginRight = "8px";

  checkbox.addEventListener("change", () => {
    const item = groceryList.find(i => i.id === id);
    if (item) {
      item.shopping = checkbox.checked;
      calculateEstimatedTotal(groceryList);
      if (totalEl) {
        totalEl.textContent = `Estimated Total: $${calculateEstimatedTotal(groceryList)}`;
      }

      quantityInput.style.display = checkbox.checked ? "inline-block" : "none";
      qtyLabel.textContent = checkbox.checked ? "Qty:" : "";

      saveList();

      // listItem that is unchecked will fade-out
      const listItem = document.getElementById(id);

      //checkbox is for available for shopping or active/grocery render only
      //shopping render will have shopping true and status = active
      if (currentRenderView === 'shopping' && !checkbox.checked && listItem) { 
        //apply fad-out animation
        listItem.classList.add("flipped");

        //wait for animation to finish before re-rendering
        setTimeout(() => {
          renderList(null, groceryList.filter(item => item.shopping && item.status === "active"));
        }, 600);
      } else {
        renderList(); //this defaults to active/grocery render
      }
      
    }
  });

  return checkbox;
}



function createHideShowButton(id, status, listItem, showHidden) {
  const toggleBtn = document.createElement("span");
  toggleBtn.innerHTML = '&#x25BC'; //down arrow - for hide
  toggleBtn.style.color = '#0d6efd';
  toggleBtn.style.marginLeft = "12px";
  toggleBtn.style.cursor = "pointer";
  toggleBtn.classList.add("hide-button", "icon");

  const currentStatus = status;

  const fullItem = groceryList.find(i => i.id === id);
  if (!fullItem) return toggleBtn;

  if (status === "active") {
    toggleBtn.innerHTML = "&#x25BC"; // ▼ down arrow
    toggleBtn.addEventListener("click", () => {
      listItem.classList.add("flipped");
      setTimeout(() => {
        fullItem.status = "hidden";
        saveList();
        renderList();
      }, 500); //match css transition
    });
  } else if ((status === "hidden" && showHidden) || status === "trashBin") {
    toggleBtn.innerHTML = "&#x25B2"; // ▲ up arrow
    toggleBtn.addEventListener("click", () => {
      listItem.classList.add("flipped");
      setTimeout(() => {
        fullItem.status = "active";
        saveList();
        renderList(null, groceryList.filter(item => item.status === currentStatus), true);
      }, 400);
    });
  
  }

  return toggleBtn;
}

function createDeleteButton(id) {
  const deleteBtn = document.createElement("span");
  deleteBtn.classList.add("icon");
  deleteBtn.textContent = "X";
  deleteBtn.style.color = "red";
  deleteBtn.style.marginLeft = "12px";
  deleteBtn.style.cursor = "pointer";

  deleteBtn.addEventListener("click", () => {
    deleteItem(id);
    console.log(groceryList);
  });

  return deleteBtn;
}
      
      
//creates OBJECT DATA STRUTURE where each aisle is the key
// each aisle has array of objects
// the function takes in an array as the argument and returns an object data structure
function groupItemsByAisle(groceryList) {
  const grouped = {}
  groceryList.forEach(item => { //loops thru each item in the groceryList
    const aisle = item.aisle || "Unassigned"; //extracts aisle value, uses unassigned if there's no aisle
    if (!grouped[aisle]) grouped[aisle] = []; // if aisle key doesn't exist, create an empty array for it
    grouped[aisle].push(item); // adds current item to the correct aisle array
  });
  return grouped;  
}

function calculateEstimatedTotal(list = groceryList) {
  const filtered = list.filter(item => item.shopping && item.status === "active");

  return filtered.reduce((total, item) => {
    const qty = parseFloat(item.quantity) || 1;
    const price = parseFloat(item.price) || 0;
    return total + qty * price;
  }, 0).toFixed(2);
}


addItemBtn.addEventListener('click', addItemToList)
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addItemBtn.click()
})

groceryListBtn.addEventListener("click", () => {
  currentRenderView = 'grocery';
  showInputcontainer();
  h1El.textContent = `GROCERY LIST`
  console.log(currentRenderView);
  renderList(null, groceryList.filter(item => item.status === "active"));  
});

shoppingListBtn.addEventListener("click", () => {
  currentRenderView = 'shopping';
  hideInputcontainer();
  h1El.textContent = `SHOPPING LIST`
  console.log(currentRenderView);
  renderList(null, groceryList.filter(item => item.shopping && item.status === "active"));
});

hiddenItemsBtn.addEventListener("click", () => {
  currentRenderView = 'hidden';
  hideInputcontainer();
  h1El.textContent = `HIDDEN ITEMS`
  console.log(currentRenderView);
  renderList(null, groceryList.filter(item => item.status === "hidden"), true); // showHidden = true, 3rd arguement
});



selectAllBtn.addEventListener("click", () => {
  groceryList.forEach(item => {
    if (item.status === "active") {
      item.shopping = true;
    }
  });
  saveList();
  renderList(null, groceryList.filter(item => item.status === "active"));
});

deselectAllBtn.addEventListener("click", () => {
  groceryList.forEach(item => {
    if (item.status === "active") {
      item.shopping = false;
    }
  });
  saveList();
  renderList(null, groceryList.filter(item => item.status === "active"));
});

trashItemsBtn.addEventListener("click", () => {
  currentRenderView = 'trashBin';
  hideInputcontainer();
  h1El.textContent = `TRASH BIN`
  console.log(currentRenderView);
  renderList(null, groceryList.filter(item => item.status === "trashBin"), false);
});

function hideInputcontainer() {
  inputContainer.classList.remove("fade-in");
  addBtnContainer.classList.remove("fade-in");
  inputContainer.classList.add("fade-out");
  addBtnContainer.classList.add("fade-out");
  setTimeout(() => {
    inputContainer.classList.add("hidden");
    addBtnContainer.classList.add("hidden");
  }, 600);
}

function showInputcontainer() {
  inputContainer.classList.remove("fade-out");
  addBtnContainer.classList.remove("fade-out");
  setTimeout(() => {
    inputContainer.classList.add("fade-in");
    addBtnContainer.classList.add("fade-in");
    inputContainer.classList.remove("hidden");
    addBtnContainer.classList.remove("hidden");
  }, 400);
}

document.getElementById('save-edit').addEventListener('click', () => {
  const itemData = groceryList.find(i => i.id === currentEditId);
  if (itemData) {
    
    itemData.item = document.getElementById('edit-item-name').value;
    itemData.group = document.getElementById('edit-item-group').value;
    itemData.price = parseFloat(document.getElementById('edit-item-price').value);
    itemData.quantity = parseFloat(document.getElementById('edit-item-qty').value);

    saveList();
    renderList();
  }
  document.getElementById('edit-modal').classList.add('hidden');
});

document.getElementById('cancel-edit').addEventListener('click', () => {
  document.getElementById('edit-modal').classList.add('hidden');
});
  
printBtn.addEventListener('click', () => {
  shoppingListBtn.click();
  setTimeout(() => {
    window.print();
  }, 100); // Give DOM time to update
});

//search modal
searchBtn.addEventListener('click', () => {
  searchModal.classList.toggle('search-visible');
  searchModal.classList.toggle('bounce-in-top');
  searchModal.classList.toggle('search-hidden');
  searchInput.value = "";
  searchResults.innerHTML = "";
  searchInput.focus();
});

searchInput.addEventListener('input', () => {
  const query = searchInput.value.toLowerCase();

  const matches = groceryList.filter(i => {
    const itemMatch = i.item && i.item.toLowerCase().includes(query);
    const groupMatch = i.group && i.group.toLowerCase().includes(query);
    return itemMatch || groupMatch;
  });

  groceryList.forEach(i => {
    if (!i.item) console.warn("Missing name:", i);
  });

  searchResults.innerHTML = matches.map(match => `
    <li>${match.item} ${match.group} ${match.store} ${match.aisle} ${match.status}</li>
  `).join('');
});