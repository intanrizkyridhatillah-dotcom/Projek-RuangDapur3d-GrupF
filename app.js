// --- 1. INISIASI SCENE, CAMERA, & RENDERER ---
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdbeafe);
scene.fog = new THREE.Fog(0xdbeafe, 16, 35);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(-4.2, 4.3, 8.2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
document.body.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.maxPolarAngle = Math.PI / 2 - 0.02;
controls.target.set(0.2, 1.5, -1.2);


// --- 2. GENERATOR TEKSTUR PROSEDURAL ---
function createMarbleTexture(repeatX, repeatY, withGrid = true) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 22; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * 512, 0);
        ctx.bezierCurveTo(
            Math.random() * 512, 170,
            Math.random() * 512, 340,
            Math.random() * 512, 512
        );
        ctx.stroke();
    }

    if (withGrid) {
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2;
        const step = 256;
        for (let i = 0; i <= 512; i += step) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    return texture;
}

function createLightOakTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#d8b68c';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#c49d70';
    for (let i = 0; i < 55; i++) {
        ctx.fillRect(Math.random() * 256, 0, 1 + Math.random() * 1.5, 256);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

const floorMarbleTex = createMarbleTexture(5, 5, true);
const backsplashMarbleTex = createMarbleTexture(2, 1, false);
const oakTex = createLightOakTexture();


// --- 3. PENCAHAYAAN & SHADING ---
const ambientLight = new THREE.AmbientLight(0xf8fafc, 0.75);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1.15);
sunLight.position.set(-4, 9, 7);
sunLight.castShadow = true;
sunLight.shadow.mapSize.width = 2048;
sunLight.shadow.mapSize.height = 2048;
sunLight.shadow.camera.near = 0.5;
sunLight.shadow.camera.far = 28;
sunLight.shadow.camera.left = -8;
sunLight.shadow.camera.right = 8;
sunLight.shadow.camera.top = 8;
sunLight.shadow.camera.bottom = -8;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

const windowLight = new THREE.PointLight(0xe0f2fe, 0.55, 12);
windowLight.position.set(-5.2, 3.0, 0.5);
scene.add(windowLight);

const pendantLight = new THREE.PointLight(0xfef08a, 0.55, 12);
pendantLight.position.set(0.2, 2.9, 0.6);
pendantLight.castShadow = true;
scene.add(pendantLight);


// --- 4. LANTAI & DINDING BATAS AREA ---
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 12),
    new THREE.MeshStandardMaterial({ map: floorMarbleTex, roughness: 0.25, metalness: 0.05 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const wallBlueMat = new THREE.MeshStandardMaterial({ color: 0x9bb7d4, roughness: 0.85 });
const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });

const backWall = new THREE.Mesh(new THREE.PlaneGeometry(13, 5.4), wallBlueMat);
backWall.position.set(0, 2.7, -4.2);
backWall.receiveShadow = true;
scene.add(backWall);

const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5.4), wallBlueMat);
leftWall.rotation.y = Math.PI / 2;
leftWall.position.set(-6.5, 2.7, 1.8);
leftWall.receiveShadow = true;
scene.add(leftWall);

function addWallMoldings(width, isLeftWall) {
    const group = new THREE.Group();

    const crown = new THREE.Mesh(new THREE.BoxGeometry(width, 0.16, 0.08), whiteTrimMat);
    crown.position.set(0, 5.32, 0.04);
    group.add(crown);

    const lowerWainscot = new THREE.Mesh(new THREE.BoxGeometry(width, 1.45, 0.02), whiteTrimMat);
    lowerWainscot.position.set(0, 0.725, 0.01);
    lowerWainscot.receiveShadow = true;
    group.add(lowerWainscot);

    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.07, 0.05), whiteTrimMat);
    rail.position.set(0, 1.46, 0.025);
    group.add(rail);

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, 0.04), whiteTrimMat);
    plinth.position.set(0, 0.07, 0.02);
    group.add(plinth);

    if (isLeftWall) {
        group.rotation.y = Math.PI / 2;
        group.position.set(-6.5, 0, 1.8);
    } else {
        group.position.set(0, 0, -4.2);
    }
    scene.add(group);
}

addWallMoldings(13, false);
addWallMoldings(12, true);

// Panel wainscoting di dinding belakang kanan (di bawah area 3 figura baru)
[4.4, 5.6].forEach(xPos => {
    const boxTrim = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 0.02), whiteTrimMat);
    boxTrim.position.set(xPos, 0.76, -4.175);
    scene.add(boxTrim);
});


// --- 5. JENDELA GRID BESAR (DENGAN DAUN JENDELA BUKA-TUTUP) ---
const windowGroup = new THREE.Group();
const windowGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 2.7),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
);
windowGroup.add(windowGlass);

const wTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.12, 0.1), whiteTrimMat); wTop.position.y = 1.4;
const wBot = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.12, 0.14), whiteTrimMat); wBot.position.y = -1.4;
const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.9, 0.1), whiteTrimMat); wLeft.position.x = -1.4;
const wRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.9, 0.1), whiteTrimMat); wRight.position.x = 1.4;
windowGroup.add(wTop, wBot, wLeft, wRight);

[-0.45, 0.45].forEach(vx => {
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.7, 0.06), whiteTrimMat);
    vBar.position.x = vx;
    windowGroup.add(vBar);
});
[-0.68, 0, 0.68].forEach(hy => {
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.045, 0.06), whiteTrimMat);
    hBar.position.y = hy;
    windowGroup.add(hBar);
});

// Daun jendela tengah yang bisa dibuka-tutup
const windowSashPivot = new THREE.Group();
windowSashPivot.position.set(-0.45, 0, 0.05);
const sashMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1.35, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.55 })
);
sashMesh.position.x = 0.45;
const sashBorder = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.37, 0.02), whiteTrimMat);
sashBorder.position.set(0.45, 0, -0.02);
windowSashPivot.add(sashMesh, sashBorder);
windowGroup.add(windowSashPivot);

windowGroup.rotation.y = Math.PI / 2;
windowGroup.position.set(-6.45, 2.75, 0.6);
scene.add(windowGroup);


// --- 6. KULKAS RETRO PASTEL SKY BLUE (PINTU ATAS & BAWAH BISA DIBUKA) ---
const fridgeGroup = new THREE.Group();
fridgeGroup.name = 'fridge';
const fridgeBlueMat = new THREE.MeshStandardMaterial({ color: 0xa5d8ff, roughness: 0.28 });
const fridgeInteriorMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
const silverMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });

// Badan utama kulkas & rak dalam
const fridgeBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.55, 1.08), fridgeBlueMat);
fridgeBody.position.set(0, 1.275, -0.035);
fridgeBody.castShadow = true;
fridgeBody.receiveShadow = true;
fridgeGroup.add(fridgeBody);

const fridgeInner = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 2.4), fridgeInteriorMat);
fridgeInner.position.set(0, 1.275, 0.51);
fridgeGroup.add(fridgeInner);

[0.65, 1.15, 1.65, 2.1].forEach(sy => {
    const shelfLine = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.02, 0.12), silverMat);
    shelfLine.position.set(0, sy, 0.46);
    fridgeGroup.add(shelfLine);
});

// Engsel Kiri Pintu Freezer Atas
const fridgeTopDoorPivot = new THREE.Group();
fridgeTopDoorPivot.position.set(-0.575, 2.17, 0.54);
const topDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.75, 0.07), fridgeBlueMat);
topDoorMesh.position.x = 0.575;
topDoorMesh.castShadow = true;
const handleTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.06), silverMat);
handleTop.position.set(0.92, -0.22, 0.05);
fridgeTopDoorPivot.add(topDoorMesh, handleTop);
fridgeGroup.add(fridgeTopDoorPivot);

// Engsel Kiri Pintu Kulkas Bawah
const fridgeBotDoorPivot = new THREE.Group();
fridgeBotDoorPivot.position.set(-0.575, 0.89, 0.54);
const botDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.76, 0.07), fridgeBlueMat);
botDoorMesh.position.x = 0.575;
botDoorMesh.castShadow = true;
const handleBot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.06), silverMat);
handleBot.position.set(0.92, 0.72, 0.05);
fridgeBotDoorPivot.add(botDoorMesh, handleBot);
fridgeGroup.add(fridgeBotDoorPivot);

fridgeGroup.position.set(-5.75, 0, -2.1);
scene.add(fridgeGroup);

// Rak Ambalan Kayu + Toples & Tanaman
const wallShelf = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.06, 1.45),
    new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.5 })
);
wallShelf.position.set(-6.25, 3.05, -2.0);
wallShelf.castShadow = true;
scene.add(wallShelf);

[-2.45, -2.18, -1.9].forEach((zPos, idx) => {
    const jarHeight = 0.22 + idx * 0.03;
    const jar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, jarHeight, 20),
        new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xffffff : 0xd2b48c, roughness: 0.3 })
    );
    jar.position.set(-6.22, 3.08 + jarHeight / 2, zPos);
    scene.add(jar);
});

const miniPot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.14, 16), whiteTrimMat);
miniPot.position.set(-6.22, 3.15, -1.52);
const miniPlant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 1), new THREE.MeshStandardMaterial({ color: 0x2f855a }));
miniPlant.position.set(-6.22, 3.26, -1.52);
scene.add(miniPot, miniPlant);


// --- 7. KITCHEN SET HURUF L (SUDUT RAPAT & PERALATAN LENGKAP) ---
const kitchenGroup = new THREE.Group();
const navyMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.42 });
const navyTrimMat = new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.4 });
const counterMarbleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.18 });
const backsplashMat = new THREE.MeshStandardMaterial({ map: backsplashMarbleTex, roughness: 0.22 });
const oakCabinetMat = new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.5 });

const mainBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.25, 1.12), navyMat);
mainBase.position.set(0.4, 0.625, -3.565);
mainBase.castShadow = true;
mainBase.receiveShadow = true;
kitchenGroup.add(mainBase);

const mainCounter = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.07, 1.22), counterMarbleMat);
mainCounter.position.set(0.4, 1.285, -3.53);
mainCounter.castShadow = true;
mainCounter.receiveShadow = true;
kitchenGroup.add(mainCounter);

// Sudut L menempel rapat ke dinding belakang tanpa celah
const sideBase = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 2.75), navyMat);
sideBase.position.set(-2.97, 0.625, -2.75);
sideBase.castShadow = true;
sideBase.receiveShadow = true;
kitchenGroup.add(sideBase);

const sideCounter = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.07, 2.82), counterMarbleMat);
sideCounter.position.set(-2.95, 1.285, -2.75);
sideCounter.castShadow = true;
sideCounter.receiveShadow = true;
kitchenGroup.add(sideCounter);

const cabinetDoorPivots = [];
[-1.7, -0.65, 1.45, 2.5].forEach((px, idx) => {
    const isLeftHinge = idx % 2 === 0;
    const pivot = new THREE.Group();
    pivot.position.set(px + (isLeftHinge ? -0.475 : 0.475), 0.62, -2.99);
    pivot.userData.openAngle = isLeftHinge ? -Math.PI / 2.3 : Math.PI / 2.3;

    const door = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.03), navyTrimMat);
    door.position.x = isLeftHinge ? 0.475 : -0.475;
    door.castShadow = true;

    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), silverMat);
    knob.position.set(isLeftHinge ? 0.84 : -0.84, 0.4, 0.025);

    pivot.add(door, knob);
    kitchenGroup.add(pivot);
    cabinetDoorPivots.push(pivot);
});

const ovenCavity = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.85, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
);
ovenCavity.position.set(0.4, 0.65, -2.99);
kitchenGroup.add(ovenCavity);

const ovenDoorPivot = new THREE.Group();
ovenDoorPivot.position.set(0.4, 0.24, -2.96);

const ovenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.84, 0.04), silverMat);
ovenFrame.position.y = 0.42;
const ovenGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.54),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8, roughness: 0.1 })
);
ovenGlass.position.set(0, 0.42, 0.025);
const ovenHandle = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.03, 0.04), silverMat);
ovenHandle.position.set(0, 0.76, 0.035);
ovenDoorPivot.add(ovenFrame, ovenGlass, ovenHandle);
kitchenGroup.add(ovenDoorPivot);

const backsplash = new THREE.Mesh(new THREE.BoxGeometry(6.75, 1.25, 0.03), backsplashMat);
backsplash.position.set(-0.17, 1.94, -4.16);
kitchenGroup.add(backsplash);

const upperCabinetBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.15, 0.62), oakCabinetMat);
upperCabinetBody.position.set(0.4, 3.15, -3.86);
upperCabinetBody.castShadow = true;
kitchenGroup.add(upperCabinetBody);

for (let i = 0; i < 7; i++) {
    const ux = -2.0 + i * 0.8;
    const isLeftHinge = i % 2 === 0;
    const uPivot = new THREE.Group();
    uPivot.position.set(ux + (isLeftHinge ? -0.37 : 0.37), 3.15, -3.54);
    uPivot.userData.openAngle = isLeftHinge ? -Math.PI / 2.3 : Math.PI / 2.3;

    const uDoor = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.05, 0.025), oakCabinetMat);
    uDoor.position.x = isLeftHinge ? 0.37 : -0.37;

    const uKnob = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 10), silverMat);
    uKnob.position.set(isLeftHinge ? 0.64 : -0.64, -0.42, 0.025);

    uPivot.add(uDoor, uKnob);
    kitchenGroup.add(uPivot);
    cabinetDoorPivots.push(uPivot);
}

const slimHood = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.58), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 }));
slimHood.position.set(0.4, 2.54, -3.78);
kitchenGroup.add(slimHood);

scene.add(kitchenGroup);

// Peralatan & Aksesori di Atas Meja Dapur
const stove = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.72), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.85 }));
stove.position.set(0.4, 1.335, -3.52);
scene.add(stove);

[0.12, 0.68].forEach(px => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.18, 24), silverMat);
    pot.position.set(px, 1.44, -3.52);
    pot.castShadow = true;
    scene.add(pot);
});

const sinkGroup = new THREE.Group();
const sinkRim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.86), silverMat);
const sinkBasin = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.035, 0.74),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.25 })
);
sinkBasin.position.y = 0.005;
const faucetBase = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.34, 12), silverMat);
faucetBase.position.set(-0.28, 0.18, 0);
const faucetNeck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.025), silverMat);
faucetNeck.position.set(-0.2, 0.34, 0);
const faucetTip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.06, 10), silverMat);
faucetTip.position.set(-0.12, 0.31, 0);
sinkGroup.add(sinkRim, sinkBasin, faucetBase, faucetNeck, faucetTip);
sinkGroup.position.set(-2.95, 1.33, -2.25);
scene.add(sinkGroup);

const espressoMachine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.34), silverMat);
espressoMachine.position.set(-2.95, 1.53, -3.45);
espressoMachine.castShadow = true;
scene.add(espressoMachine);

const dishRack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.36), whiteTrimMat);
dishRack.position.set(-2.95, 1.34, -1.62);
scene.add(dishRack);
[-1.72, -1.65, -1.58, -1.51].forEach(pz => {
    const dryPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 20), whiteTrimMat);
    dryPlate.rotation.z = Math.PI / 2.3;
    dryPlate.position.set(-2.95, 1.46, pz);
    scene.add(dryPlate);
});

const utensilHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 16), whiteTrimMat);
utensilHolder.position.set(-0.55, 1.43, -3.68);
scene.add(utensilHolder);

[-1.05, -1.28, -1.51].forEach((sx, idx) => {
    const spiceJar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.18 + idx * 0.02, 16),
        new THREE.MeshStandardMaterial({ color: idx === 1 ? 0x93c5fd : 0xffffff, roughness: 0.25 })
    );
    spiceJar.position.set(sx, 1.41 + idx * 0.01, -3.72);
    spiceJar.castShadow = true;
    scene.add(spiceJar);
});

const blenderBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 16), navyMat);
blenderBase.position.set(-1.95, 1.4, -3.55);
const blenderJar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.09, 0.28, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.65 })
);
blenderJar.position.set(-1.95, 1.62, -3.55);
scene.add(blenderBase, blenderJar);

const toaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.18), silverMat);
toaster.position.set(1.38, 1.42, -3.55);
toaster.castShadow = true;
scene.add(toaster);

const coffeeGroup = new THREE.Group();
coffeeGroup.name = 'coffee';
const coffeeMaker = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.32), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5 }));
coffeeMaker.position.y = 0.22;
coffeeMaker.castShadow = true;
coffeeGroup.add(coffeeMaker);
coffeeGroup.position.set(1.95, 1.32, -3.52);
scene.add(coffeeGroup);

const fruitBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.1, 0.1, 20), whiteTrimMat);
fruitBowl.position.set(2.48, 1.37, -3.42);
const apple1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), new THREE.MeshStandardMaterial({ color: 0xef4444 }));
apple1.position.set(2.44, 1.43, -3.4);
const apple2 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), new THREE.MeshStandardMaterial({ color: 0x22c55e }));
apple2.position.set(2.52, 1.43, -3.44);
scene.add(fruitBowl, apple1, apple2);

const cuttingBoard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.3), oakCabinetMat);
cuttingBoard.position.set(2.88, 1.53, -3.65);
cuttingBoard.rotation.z = -0.15;
scene.add(cuttingBoard);


// --- 8. KARPET, SET MEJA MAKAN, & 4 KURSI DUSTY BLUE ---
const kitchenRug = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.015, 0.85),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.95 })
);
kitchenRug.position.set(0.7, 0.008, -2.25);
kitchenRug.receiveShadow = true;
scene.add(kitchenRug);

const diningRug = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.015, 2.5),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.95 })
);
diningRug.position.set(0.1, 0.008, 0.65);
diningRug.receiveShadow = true;
scene.add(diningRug);

const diningGroup = new THREE.Group();
diningGroup.name = 'dining';

const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.07, 1.25), oakCabinetMat);
tableTop.position.y = 0.96;
tableTop.castShadow = true;
tableTop.receiveShadow = true;
diningGroup.add(tableTop);

[[-0.98, 0.48, -0.5], [0.98, 0.48, -0.5], [-0.98, 0.48, 0.5], [0.98, 0.48, 0.5]].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.96, 12), oakCabinetMat);
    leg.position.set(lx, ly, lz);
    leg.castShadow = true;
    diningGroup.add(leg);
});

const chairFabricMat = new THREE.MeshStandardMaterial({ color: 0x5c7cfa, roughness: 0.65 });
const chairLayout = [
    { x: -0.55, z: -0.82, rot: 0, id: 'chair_back_1' },
    { x: 0.55, z: -0.82, rot: 0, id: 'chair_back_2' },
    { x: -0.55, z: 0.82, rot: Math.PI, id: 'chair1' },
    { x: 0.55, z: 0.82, rot: Math.PI, id: 'chair_front_2' }
];

let chair1Group = null;

chairLayout.forEach(pos => {
    const chair = new THREE.Group();
    chair.name = pos.id;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.46), chairFabricMat);
    seat.position.y = 0.52;
    seat.castShadow = true;
    chair.add(seat);

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.06), chairFabricMat);
    backrest.position.set(0, 0.78, -0.2);
    backrest.castShadow = true;
    chair.add(backrest);

    [[-0.19, 0.26, -0.18], [0.19, 0.26, -0.18], [-0.19, 0.26, 0.18], [0.19, 0.26, 0.18]].forEach(([cx, cy, cz]) => {
        const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.014, 0.52, 8), oakCabinetMat);
        cLeg.position.set(cx, cy, cz);
        chair.add(cLeg);
    });

    chair.position.set(pos.x, 0, pos.z);
    chair.rotation.y = pos.rot;
    diningGroup.add(chair);

    if (pos.id === 'chair1') {
        chair1Group = chair;
    }
});

const glassMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7, roughness: 0.1 });
[
    { px: -0.55, pz: -0.35, gx: -0.35, gz: -0.32 },
    { px: 0.55, pz: -0.35, gx: 0.75, gz: -0.32 },
    { px: -0.55, pz: 0.35, gx: -0.75, gz: 0.32 },
    { px: 0.55, pz: 0.35, gx: 0.35, gz: 0.32 }
].forEach(item => {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.02, 24), whiteTrimMat);
    plate.position.set(item.px, 1.005, item.pz);
    plate.castShadow = true;
    diningGroup.add(plate);

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.12, 16), glassMat);
    glass.position.set(item.gx, 1.055, item.gz);
    diningGroup.add(glass);
});

const centerVase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.24, 20), whiteTrimMat);
centerVase.position.set(0, 1.11, 0);
centerVase.castShadow = true;
const centerFoliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 1), new THREE.MeshStandardMaterial({ color: 0x3b6e52 }));
centerFoliage.position.set(0, 1.3, 0);
centerFoliage.castShadow = true;
diningGroup.add(centerVase, centerFoliage);

diningGroup.position.set(0.1, 0, 0.65);
scene.add(diningGroup);


// --- 9. LAMPU GANTUNG SILINDER (SAKLAR ON/OFF MANUAL) ---
const pendantGroup = new THREE.Group();
pendantGroup.name = 'pendant';

const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.2, 8), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
cord.position.y = 1.1;
pendantGroup.add(cord);

const drumShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.18, 32),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75, roughness: 0.25 })
);
pendantGroup.add(drumShade);

const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.7 });
const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 24), bulbMat);
bulb.position.y = -0.095;
pendantGroup.add(bulb);

pendantGroup.position.set(0.1, 3.1, 0.65);
scene.add(pendantGroup);


// --- 10. TEKSTUR WAJIB: 1 ORANG 1 FIGURA (DIGESER KE KANAN JAUH DARI LEMARI) ---
const textureLoader = new THREE.TextureLoader();

function createMemberPhotoFrame(nameId, fileName, labelText, posX, posY, posZ) {
    const group = new THREE.Group();
    group.name = nameId;

    const border = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.92, 0.04),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 })
    );
    group.add(border);

    const innerMat = new THREE.Mesh(
        new THREE.PlaneGeometry(0.66, 0.82),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    innerMat.position.z = 0.022;
    group.add(innerMat);

    function setPhotoPlane(tex) {
        const photoMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(0.58, 0.74),
            new THREE.MeshBasicMaterial({ map: tex })
        );
        photoMesh.position.z = 0.026;
        group.add(photoMesh);
    }

        textureLoader.load(
        fileName,
        (texture) => {
            if (THREE.SRGBColorSpace) {
                texture.colorSpace = THREE.SRGBColorSpace;
            }
            texture.needsUpdate = true;
            setPhotoPlane(texture);
        },
        undefined,
        (err) => {
            console.warn('Fallback ke canvas untuk:', fileName, err);

            const canvas = document.createElement('canvas');
            canvas.width = 256;
            canvas.height = 300;
            const ctx = canvas.getContext('2d');

            ctx.fillStyle = '#e0f2fe';
            ctx.fillRect(0, 0, 256, 300);

            ctx.fillStyle = '#93c5fd';
            ctx.beginPath();
            ctx.arc(128, 105, 42, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(128, 225, 68, Math.PI, 0);
            ctx.fill();

            ctx.fillStyle = '#1e3a8a';
            ctx.font = 'bold 18px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(labelText, 128, 268);

            ctx.font = '12px sans-serif';
            ctx.fillStyle = '#2563eb';
            ctx.fillText(fileName, 128, 288);

            setPhotoPlane(new THREE.CanvasTexture(canvas));
        }
    );

    group.position.set(posX, posY, posZ);
    scene.add(group);
    return group;
}

// Posisi digeser ke kanan (X = 4.05, 4.95, 5.85) agar berjarak lega dari lemari dapur
const photo1Group = createMemberPhotoFrame('photo1', './assets/intan.jpg', 'INTAN', 4.05, 3.05, -4.17);
const photo2Group = createMemberPhotoFrame('photo2', './assets/zahry.jpg', 'ZAHRY', 4.95, 3.05, -4.17);
const photo3Group = createMemberPhotoFrame('photo3', './assets/alpin.jpg', 'ALPIN', 5.85, 3.05, -4.17);


// --- 11. STATE & KONTROL BUKA-TUTUP MANUAL + TOGGLE SIDEBAR ---
const doorStates = {
    fridgeOpen: false,
    ovenOpen: false,
    cabinetsOpen: false,
    windowOpen: false,
    lampOn: true
};

// Toggle Sidebar Muncul / Hilang
const uiPanelEl = document.getElementById('ui-panel');
const toggleSidebarBtn = document.getElementById('btn-toggle-sidebar');
toggleSidebarBtn.addEventListener('click', () => {
    const isHidden = uiPanelEl.classList.toggle('hidden');
    toggleSidebarBtn.textContent = isHidden ? '☰ Tampilkan Panel' : '✕ Sembunyikan Panel';
});

// Toggle Pintu Kulkas
function toggleFridgeDoors() {
    doorStates.fridgeOpen = !doorStates.fridgeOpen;
}
document.getElementById('toggle-fridge').addEventListener('click', toggleFridgeDoors);

// Toggle Pintu Oven
function toggleOvenDoor() {
    doorStates.ovenOpen = !doorStates.ovenOpen;
}
document.getElementById('toggle-oven').addEventListener('click', toggleOvenDoor);

// Toggle Semua Pintu Lemari / Kabinet
function toggleCabinetDoors() {
    doorStates.cabinetsOpen = !doorStates.cabinetsOpen;
}
document.getElementById('toggle-cabinets').addEventListener('click', toggleCabinetDoors);

// Toggle Daun Jendela
function toggleWindowSash() {
    doorStates.windowOpen = !doorStates.windowOpen;
}
document.getElementById('toggle-window').addEventListener('click', toggleWindowSash);

// Toggle Saklar Lampu Gantung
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


// --- 12. TRANSFORMASI OBJEK (TOMBOL + DRAG MOUSE LANGSUNG) ---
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

// Raycaster: Klik Pintu untuk Buka-Tutup + Drag Benda untuk Geser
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

    // Cek apakah yang diklik adalah pintu / oven / jendela / lampu
    const doorTargets = [
        fridgeTopDoorPivot, fridgeBotDoorPivot, ovenDoorPivot,
        windowSashPivot, pendantGroup, ...cabinetDoorPivots
    ];
    const doorHits = raycaster.intersectObjects(doorTargets, true);
    clickedInteractiveDoor = doorHits.length > 0 ? doorHits[0].object : null;

    // Cek benda yang dapat digeser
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


// --- 13. KONTROL KAMERA & PENCAHAYAAN ---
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


// --- 14. RENDER LOOP & ANIMASI HALUS PINTU ---
function animate() {
    requestAnimationFrame(animate);

    // Animasi halus buka-tutup pintu kulkas
    const targetFridgeRot = doorStates.fridgeOpen ? -Math.PI / 2.2 : 0;
    fridgeTopDoorPivot.rotation.y += (targetFridgeRot - fridgeTopDoorPivot.rotation.y) * 0.12;
    fridgeBotDoorPivot.rotation.y += (targetFridgeRot - fridgeBotDoorPivot.rotation.y) * 0.12;

    // Animasi halus buka-tutup pintu oven
    const targetOvenRot = doorStates.ovenOpen ? Math.PI / 2.2 : 0;
    ovenDoorPivot.rotation.x += (targetOvenRot - ovenDoorPivot.rotation.x) * 0.12;

    // Animasi halus buka-tutup daun jendela
    const targetWinRot = doorStates.windowOpen ? -Math.PI / 3 : 0;
    windowSashPivot.rotation.y += (targetWinRot - windowSashPivot.rotation.y) * 0.12;

    // Animasi halus buka-tutup semua pintu kabinet dapur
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