const doorStates = {
    fridgeOpen: false,
    ovenOpen: false,
    cabinetsOpen: false,
    windowOpen: false,
    lampOn: true
};

const uiPanelEl = document.getElementById('ui-panel');
const toggleSidebarBtn = document.getElementById('btn-toggle-sidebar');
toggleSidebarBtn.addEventListener('click', () => {
    const isHidden = uiPanelEl.classList.toggle('hidden');
    toggleSidebarBtn.textContent = isHidden ? '☰ Tampilkan Panel' : '✕ Sembunyikan Panel';
});

function toggleFridgeDoors() {
    doorStates.fridgeOpen = !doorStates.fridgeOpen;
}
document.getElementById('toggle-fridge').addEventListener('click', toggleFridgeDoors);

function toggleOvenDoor() {
    doorStates.ovenOpen = !doorStates.ovenOpen;
}
document.getElementById('toggle-oven').addEventListener('click', toggleOvenDoor);

function toggleCabinetDoors() {
    doorStates.cabinetsOpen = !doorStates.cabinetsOpen;
}
document.getElementById('toggle-cabinets').addEventListener('click', toggleCabinetDoors);

function toggleWindowSash() {
    doorStates.windowOpen = !doorStates.windowOpen;
}
document.getElementById('toggle-window').addEventListener('click', toggleWindowSash);

function togglePendantLamp() {
    doorStates.lampOn = !doorStates.lampOn;
    if (doorStates.lampOn) {
        pendantLight.intensity = isNight ? 2.1 : 0.65;
        bulbMat.emissiveIntensity = isNight ? 2.2 : 0.7;
    } else {
        pendantLight.intensity = 0;
        bulbMat.emissiveIntensity = 0;
    }
}
document.getElementById('toggle-lamp').addEventListener('click', togglePendantLamp);

const transformableObjects = {
    dining: { obj: diningGroup, initPos: new THREE.Vector3(0.1, 0, 0.65), initRot: 0, initScale: 1 },
    chair1: { obj: chair1Group, initPos: new THREE.Vector3(-0.55, 0, 0.82), initRot: Math.PI, initScale: 1 },
    fridge: { obj: fridgeGroup, initPos: new THREE.Vector3(-5.75, 0, -2.1), initRot: 0, initScale: 1 },
    pendant: { obj: pendantGroup, initPos: new THREE.Vector3(0.1, 3.1, 0.65), initRot: 0, initScale: 1 },
    coffee: { obj: coffeeGroup, initPos: new THREE.Vector3(2.15, 1.32, -3.45), initRot: 0, initScale: 1 },
    photo1: { obj: photo1Group, initPos: new THREE.Vector3(4.05, 3.05, -4.17), initRot: 0, initScale: 1 },
    photo2: { obj: photo2Group, initPos: new THREE.Vector3(4.95, 3.05, -4.17), initRot: 0, initScale: 1 },
    photo3: { obj: photo3Group, initPos: new THREE.Vector3(5.85, 3.05, -4.17), initRot: 0, initScale: 1 }
};

const selectorEl = document.getElementById('object-selector');
const rotValEl = document.getElementById('rot-val');
const scaleValEl = document.getElementById('scale-val');

function getActiveItem() {
    const entry = transformableObjects[selectorEl.value];
    return entry && entry.obj ? entry : null;
}

function updateTransformReadout() {
    const item = getActiveItem();
    if (!item) return;
    const deg = Math.round((item.obj.rotation.y * 180) / Math.PI) % 360;
    rotValEl.textContent = deg;
    scaleValEl.textContent = item.obj.scale.x.toFixed(1);
}

selectorEl.addEventListener('change', updateTransformReadout);

const moveStep = 0.25;
const riseStep = 0.15;

document.getElementById('pos-left').addEventListener('click', () => {
    const item = getActiveItem();
    if (item) item.obj.position.x -= moveStep;
});
document.getElementById('pos-right').addEventListener('click', () => {
    const item = getActiveItem();
    if (item) item.obj.position.x += moveStep;
});
document.getElementById('pos-up').addEventListener('click', () => {
    const item = getActiveItem();
    if (item) item.obj.position.z -= moveStep;
});
document.getElementById('pos-down').addEventListener('click', () => {
    const item = getActiveItem();
    if (item) item.obj.position.z += moveStep;
});
document.getElementById('pos-rise').addEventListener('click', () => {
    const item = getActiveItem();
    if (item) item.obj.position.y += riseStep;
});
document.getElementById('pos-lower').addEventListener('click', () => {
    const item = getActiveItem();
    if (item) item.obj.position.y -= riseStep;
});

const rotStep = Math.PI / 12;
document.getElementById('rot-left').addEventListener('click', () => {
    const item = getActiveItem();
    if (!item) return;
    item.obj.rotation.y += rotStep;
    updateTransformReadout();
});
document.getElementById('rot-right').addEventListener('click', () => {
    const item = getActiveItem();
    if (!item) return;
    item.obj.rotation.y -= rotStep;
    updateTransformReadout();
});

document.getElementById('scale-up').addEventListener('click', () => {
    const item = getActiveItem();
    if (!item) return;
    const nextScale = Math.min(1.8, item.obj.scale.x + 0.1);
    item.obj.scale.set(nextScale, nextScale, nextScale);
    updateTransformReadout();
});
document.getElementById('scale-down').addEventListener('click', () => {
    const item = getActiveItem();
    if (!item) return;
    const nextScale = Math.max(0.5, item.obj.scale.x - 0.1);
    item.obj.scale.set(nextScale, nextScale, nextScale);
    updateTransformReadout();
});

document.getElementById('btn-reset-transform').addEventListener('click', () => {
    const item = getActiveItem();
    if (!item) return;
    item.obj.position.copy(item.initPos);
    item.obj.rotation.y = item.initRot;
    item.obj.scale.set(item.initScale, item.initScale, item.initScale);
    updateTransformReadout();
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const dragIntersect = new THREE.Vector3();
const dragOffset = new THREE.Vector3();

let draggedItem = null;
let pointerDownPos = { x: 0, y: 0 };
let clickedInteractiveDoor = null;

function setPointerCoords(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pointerDownPos = { x: event.clientX, y: event.clientY };
    setPointerCoords(event);
    raycaster.setFromCamera(pointer, camera);

    const doorTargets = [
        fridgeTopDoorPivot, fridgeBotDoorPivot, ovenDoorPivot,
        windowSashPivot, pendantGroup, ...cabinetDoorPivots
    ];
    const doorHits = raycaster.intersectObjects(doorTargets, true);
    clickedInteractiveDoor = doorHits.length > 0 ? doorHits[0].object : null;

    const selectableMeshes = Object.values(transformableObjects)
        .filter(entry => entry.obj)
        .map(entry => entry.obj);
    const intersects = raycaster.intersectObjects(selectableMeshes, true);

    if (intersects.length > 0) {
        let hitObj = intersects[0].object;
        while (hitObj.parent && !transformableObjects[hitObj.name]) {
            hitObj = hitObj.parent;
        }

        if (hitObj.name && transformableObjects[hitObj.name]) {
            selectorEl.value = hitObj.name;
            updateTransformReadout();

            draggedItem = transformableObjects[hitObj.name];
            dragPlane.set(new THREE.Vector3(0, 1, 0), -draggedItem.obj.position.y);

            if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
                dragOffset.subVectors(draggedItem.obj.position, dragIntersect);
            }
            controls.enabled = false;
        }
    }
});

renderer.domElement.addEventListener('pointermove', (event) => {
    if (!draggedItem) return;
    setPointerCoords(event);
    raycaster.setFromCamera(pointer, camera);

    if (raycaster.ray.intersectPlane(dragPlane, dragIntersect)) {
        if (event.shiftKey) {
            const deltaZ = (dragIntersect.z + dragOffset.z) - draggedItem.obj.position.z;
            draggedItem.obj.position.y -= deltaZ * 0.6;
        } else {
            draggedItem.obj.position.x = dragIntersect.x + dragOffset.x;
            draggedItem.obj.position.z = dragIntersect.z + dragOffset.z;
        }
    }
});

function stopDragging(event) {
    if (event && clickedInteractiveDoor) {
        const moveDist = Math.hypot(event.clientX - pointerDownPos.x, event.clientY - pointerDownPos.y);
        if (moveDist < 5) {
            let p = clickedInteractiveDoor;
            while (p) {
                if (p === fridgeTopDoorPivot || p === fridgeBotDoorPivot) { toggleFridgeDoors(); break; }
                if (p === ovenDoorPivot) { toggleOvenDoor(); break; }
                if (p === windowSashPivot) { toggleWindowSash(); break; }
                if (p === pendantGroup) { togglePendantLamp(); break; }
                if (cabinetDoorPivots.includes(p)) { toggleCabinetDoors(); break; }
                p = p.parent;
            }
        }
    }
    clickedInteractiveDoor = null;

    if (draggedItem) {
        draggedItem = null;
        controls.enabled = true;
    }
}

window.addEventListener('pointerup', stopDragging);
renderer.domElement.addEventListener('pointerleave', () => stopDragging(null));

updateTransformReadout();

document.getElementById('btn-default').addEventListener('click', () => {
    camera.position.set(-4.2, 4.3, 8.2);
    controls.target.set(0.2, 1.5, -1.2);
});

document.getElementById('btn-front').addEventListener('click', () => {
    camera.position.set(0.2, 2.3, 8.4);
    controls.target.set(0.2, 1.5, -1.8);
});

document.getElementById('btn-top').addEventListener('click', () => {
    camera.position.set(0, 11.0, 0.2);
    controls.target.set(0, 0.5, -0.8);
});

let isNight = false;
document.getElementById('btn-mode').addEventListener('click', () => {
    isNight = !isNight;
    if (isNight) {
        scene.background = new THREE.Color(0x091124);
        scene.fog.color.setHex(0x091124);
        ambientLight.intensity = 0.35;
        sunLight.intensity = 0.1;
        windowLight.intensity = 0.05;
        if (doorStates.lampOn) {
            pendantLight.intensity = 2.1;
            bulbMat.emissiveIntensity = 2.2;
        }
        windowGlass.material.color.setHex(0x172554);
    } else {
        scene.background = new THREE.Color(0xdbeafe);
        scene.fog.color.setHex(0xdbeafe);
        ambientLight.intensity = 0.75;
        sunLight.intensity = 1.15;
        windowLight.intensity = 0.55;
        if (doorStates.lampOn) {
            pendantLight.intensity = 0.65;
            bulbMat.emissiveIntensity = 0.7;
        }
        windowGlass.material.color.setHex(0xbae6fd);
    }
});

document.getElementById('light-intensity').addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    if (isNight) {
        if (doorStates.lampOn) pendantLight.intensity = val * 1.6;
    } else {
        sunLight.intensity = val;
    }
});

document.getElementById('light-color').addEventListener('input', (e) => {
    const hex = e.target.value;
    sunLight.color.set(hex);
    pendantLight.color.set(hex);
});

function animate() {
    requestAnimationFrame(animate);

    const targetFridgeRot = doorStates.fridgeOpen ? -Math.PI / 2.2 : 0;
    fridgeTopDoorPivot.rotation.y += (targetFridgeRot - fridgeTopDoorPivot.rotation.y) * 0.12;
    fridgeBotDoorPivot.rotation.y += (targetFridgeRot - fridgeBotDoorPivot.rotation.y) * 0.12;

    const targetOvenRot = doorStates.ovenOpen ? Math.PI / 2.2 : 0;
    ovenDoorPivot.rotation.x += (targetOvenRot - ovenDoorPivot.rotation.x) * 0.12;

    const targetWinRot = doorStates.windowOpen ? -Math.PI / 3 : 0;
    windowSashPivot.rotation.y += (targetWinRot - windowSashPivot.rotation.y) * 0.12;

    cabinetDoorPivots.forEach(pivot => {
        const targetRot = doorStates.cabinetsOpen ? pivot.userData.openAngle : 0;
        pivot.rotation.y += (targetRot - pivot.rotation.y) * 0.12;
    });

    controls.update();
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});