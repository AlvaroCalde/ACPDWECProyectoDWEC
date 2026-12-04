/**
 * Entrega DOM 1. Inventario de Minecraft
 */

class Item {
    constructor(name, description, quantity, maxStack) {
        this.name = name;
        this.description = description;
        this.maxStack = maxStack;
        this._quantity = 0;
        this.quantity = quantity;
    }

    set quantity(value) {
        if (value < 0) {
            this._quantity = 0;
        } else if (value > this.maxStack) {
            this._quantity = this.maxStack;
        } else {
            this._quantity = value;
        }
    }

    get quantity() {
        return this._quantity;
    }

    // Permite que JSON.stringify guarde 'quantity' en lugar de '_quantity'
    toJSON() {
        return {
            name: this.name,
            description: this.description,
            quantity: this.quantity,
            maxStack: this.maxStack
        };
    }
}

const ROWS = 4;
const COLS = 9;
let inventory = [];
let selectedSlot = null; // Guarda { row, col } de la casilla seleccionada

// Referencias al DOM
const quickBarEl = document.getElementById("quick-bar");
const mainInventoryEl = document.getElementById("main-inventory");
const statusMessageEl = document.getElementById("status-message");

// Botones principales
const btnOpenAdd = document.getElementById("btn-open-add");
const btnOpenDelete = document.getElementById("btn-open-delete");

// Modal Añadir
const addDialog = document.getElementById("add-dialog");
const step1El = document.getElementById("add-step-1");
const step2El = document.getElementById("add-step-2");
const inputName = document.getElementById("item-name");
const step2ItemName = document.getElementById("step2-item-name");
const newItemFields = document.getElementById("new-item-fields");
const inputDesc = document.getElementById("item-desc");
const inputMaxStack = document.getElementById("item-max-stack");
const inputQty = document.getElementById("item-qty");
const btnContinue = document.getElementById("btn-continue");
const btnConfirmAdd = document.getElementById("btn-confirm-add");
const btnCancelAdd1 = document.getElementById("btn-cancel-add-1");
const btnCancelAdd2 = document.getElementById("btn-cancel-add-2");

// Modal Eliminar (Ampliación opcional)
const deleteDialog = document.getElementById("delete-dialog");
const deleteItemInfo = document.getElementById("delete-item-info");
const inputDeleteQty = document.getElementById("delete-qty");
const btnCancelDelete = document.getElementById("btn-cancel-delete");
const btnConfirmDelete = document.getElementById("btn-confirm-delete");

// Variables temporales para el flujo de añadir
let pendingItemData = null;

// ==========================================
// 1. CARGA Y GUARDADO DE DATOS (FETCH)
// ==========================================

const loadInventory = async () => {
    try {
        const response = await fetch("/api/inventario");
        if (!response.ok) throw new Error("No se pudo cargar inventario.json");
        const data = await response.json();

        // Convertir los objetos planos del JSON en instancias de la clase Item
        inventory = data.map(row =>
            row.map(cell =>
                cell ? new Item(cell.name, cell.description, cell.quantity, cell.maxStack) : null
            )
        );
        renderInventory();
    } catch (error) {
        statusMessageEl.textContent = "Error al cargar el inventario. Asegúrate de iniciar el servidor.";
        console.error(error);
    }
};

const saveInventory = async () => {
    const response = await fetch("/api/inventario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inventory)
    });
    if (!response.ok) throw new Error("Error al guardar en el servidor");
};

// ==========================================
// 2. RENDERIZADO DEL DOM
// ==========================================

const renderInventory = () => {
    quickBarEl.innerHTML = "";
    mainInventoryEl.innerHTML = "";

    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            const item = inventory[i][j];
            const slot = document.createElement("div");
            slot.classList.add("slot");

            if (item !== null) {
                slot.classList.add("occupied");
                slot.title = item.description;

                const nameSpan = document.createElement("span");
                nameSpan.classList.add("slot-name");
                nameSpan.textContent = item.name;

                const qtySpan = document.createElement("span");
                qtySpan.classList.add("slot-qty");
                qtySpan.textContent = `${item.quantity}/${item.maxStack}`;

                slot.appendChild(nameSpan);
                slot.appendChild(qtySpan);

                // Marcar si es la casilla seleccionada
                if (selectedSlot && selectedSlot.row === i && selectedSlot.col === j) {
                    slot.classList.add("selected");
                }

                // Evento para seleccionar casilla ocupada
                slot.addEventListener("click", () => selectSlot(i, j));
            }

            // Fila 0 -> Barra de accesos rápidos; Filas 1 a 3 -> Inventario principal
            if (i === 0) {
                quickBarEl.appendChild(slot);
            } else {
                mainInventoryEl.appendChild(slot);
            }
        }
    }
};

const selectSlot = (row, col) => {
    selectedSlot = { row, col };
    const item = inventory[row][col];
    btnOpenDelete.disabled = false;
    statusMessageEl.textContent = `Seleccionado: ${item.name} ${item.quantity}/${item.maxStack}`;
    renderInventory();
};

const clearSelection = () => {
    selectedSlot = null;
    btnOpenDelete.disabled = true;
};

// ==========================================
// 3. LÓGICA REUTILIZADA DE LA ENTREGA 1
// ==========================================

const findItemPositions = (itemName) => {
    const positions = [];
    const lowerName = itemName.toLowerCase();

    for (let i = 0; i < ROWS; i++) {
        for (let j = 0; j < COLS; j++) {
            const item = inventory[i][j];
            if (item !== null && item.name.toLowerCase() === lowerName) {
                positions.push({ row: i, col: j, item });
            }
        }
    }
    return positions;
};

// ==========================================
// 4. FORMULARIO FLOTANTE: AÑADIR OBJETO
// ==========================================

const openAddModal = () => {
    inputName.value = "";
    inputDesc.value = "";
    inputMaxStack.value = "";
    inputQty.value = "";
    pendingItemData = null;

    step1El.classList.remove("hidden");
    step2El.classList.add("hidden");
    addDialog.showModal();
    inputName.focus();
};

btnOpenAdd.addEventListener("click", openAddModal);
btnCancelAdd1.addEventListener("click", () => addDialog.close());
btnCancelAdd2.addEventListener("click", () => addDialog.close());

// Paso 1 -> Buscar si el objeto existe
btnContinue.addEventListener("click", () => {
    const nameInput = inputName.value.trim();
    if (!nameInput) {
        alert("Introduce el nombre del objeto.");
        return;
    }

    const existing = findItemPositions(nameInput);

    if (existing.length > 0) {
        const baseItem = existing[0].item;
        pendingItemData = {
            isNew: false,
            name: baseItem.name,
            description: baseItem.description,
            maxStack: baseItem.maxStack
        };
        newItemFields.classList.add("hidden");
    } else {
        pendingItemData = {
            isNew: true,
            name: nameInput
        };
        newItemFields.classList.remove("hidden");
    }

    step2ItemName.textContent = pendingItemData.name;
    step1El.classList.add("hidden");
    step2El.classList.remove("hidden");
});

// Paso 2 -> Repartir unidades y guardar en JSON
btnConfirmAdd.addEventListener("click", async () => {
    let { isNew, name, description, maxStack } = pendingItemData;
    let quantity = parseInt(inputQty.value);

    if (isNew) {
        description = inputDesc.value.trim() || "Sin descripción";
        maxStack = parseInt(inputMaxStack.value);
        if (isNaN(maxStack) || maxStack <= 0) {
            alert("Introduce un máximo por stack válido (mayor que 0).");
            return;
        }
    }

    if (isNaN(quantity) || quantity <= 0) {
        alert("Introduce una cantidad válida (mayor que 0).");
        return;
    }

    const initialQty = quantity;

    // 1. Llenar stacks existentes con espacio libre
    for (let i = 0; i < ROWS && quantity > 0; i++) {
        for (let j = 0; j < COLS && quantity > 0; j++) {
            const item = inventory[i][j];
            if (item !== null && item.name === name && item.quantity < item.maxStack) {
                const spaceLeft = item.maxStack - item.quantity;
                const toAdd = Math.min(quantity, spaceLeft);
                item.quantity += toAdd;
                quantity -= toAdd;
            }
        }
    }

    // 2. Repartir sobrantes en huecos vacíos
    while (quantity > 0) {
        let placed = false;
        for (let i = 0; i < ROWS && !placed; i++) {
            for (let j = 0; j < COLS && !placed; j++) {
                if (inventory[i][j] === null) {
                    const qtyToPlace = Math.min(quantity, maxStack);
                    inventory[i][j] = new Item(name, description, qtyToPlace, maxStack);
                    quantity -= qtyToPlace;
                    placed = true;
                }
            }
        }
        if (!placed) break; // Inventario lleno
    }

    try {
        await saveInventory();
        addDialog.close();
        clearSelection();
        renderInventory();

        const addedQty = initialQty - quantity;
        if (quantity > 0) {
            statusMessageEl.textContent = `Se añadieron ${addedQty} unidades de ${name}. Aviso: ${quantity} unidades sin colocar por falta de espacio.`;
        } else {
            statusMessageEl.textContent = `Se añadieron ${addedQty} unidades de ${name} correctamente.`;
        }
    } catch (error) {
        alert("No se pudo guardar el inventario en el servidor.");
    }
});

// ==========================================
// 5. FORMULARIO FLOTANTE: ELIMINAR UNIDADES  (PARTE OPCIONAL)
// ==========================================

btnOpenDelete.addEventListener("click", () => {
    if (!selectedSlot) return;
    const item = inventory[selectedSlot.row][selectedSlot.col];
    if (!item) return;

    deleteItemInfo.textContent = `${item.name} · Unidades disponibles: ${item.quantity}`;
    inputDeleteQty.value = "";
    inputDeleteQty.max = item.quantity;
    deleteDialog.showModal();
    inputDeleteQty.focus();
});

btnCancelDelete.addEventListener("click", () => deleteDialog.close());

btnConfirmDelete.addEventListener("click", async () => {
    if (!selectedSlot) return;
    const { row, col } = selectedSlot;
    const item = inventory[row][col];
    const qtyToDelete = parseInt(inputDeleteQty.value);

    if (isNaN(qtyToDelete) || qtyToDelete < 1 || qtyToDelete > item.quantity) {
        alert(`Introduce un número entero entre 1 y ${item.quantity}.`);
        return;
    }

    const itemName = item.name;
    item.quantity -= qtyToDelete;

    if (item.quantity === 0) {
        inventory[row][col] = null;
    }

    try {
        await saveInventory();
        deleteDialog.close();
        clearSelection();
        renderInventory();
        statusMessageEl.textContent = `Se eliminaron ${qtyToDelete} unidades de ${itemName}.`;
    } catch (error) {
        alert("Error al guardar los cambios en el servidor.");
    }
});

// Iniciar aplicación al cargar el DOM
document.addEventListener("DOMContentLoaded", loadInventory);