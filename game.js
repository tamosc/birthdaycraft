
import * as THREE from
        "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";


// ==========================================
// GIFT LOCATIONS
// ==========================================

const gifts = [
    "Check under the hat #StayAmish", // Gift 1
    "Check behind the toilet paper", // Gift 2
    "Check in the bedside table on your side", // Gift 3
    "Check the drawer above your clothes drawers", // Gift 4
    "Check under the oven"  // Gift 5
];

const nicknames = [
    "little shit",
    "lille lort",
    "ris",
    "gul",
    "beautiful"
];


// ==========================================
// SETTINGS
// ==========================================

const app = document.querySelector("#app");
const world = document.querySelector("#world");
const overlay = document.querySelector("#overlay");
const hud = document.querySelector("#hud");
const inventory = document.querySelector("#inventory");
const hotbar = document.querySelector("#hotbar");

const SAVE_KEY = "birthdaycraft-v4-save";

let page = 0;
let unlockedGifts = 0;
let soundEnabled = true;
let updateScene = () => {};
let cleanup = () => {};
let toastTimer;

const textures = {};
const items = {};

const pageSplashes = [
    "Turn up your volume! 🔊", // Start menu
    "#vape",                 // Creeper
    "#rød",                  // Diamond Hunt
    "#banan",                // Gift 1
    "#tranquillo",           // Crafting
    "#vape",                 // Gift 2
    "#banan",                // Parkour
    "#rød",                  // Gift 3
    "#tranquillo",           // Mob Attack
    "#banan",                // Gift 4
    "#vape",                 // Ender Dragon
    "#rød",                  // Gift 5
    "I love you! ❤️"         // Donna
];

function updateSplash(text) {
    const splash = document.querySelector("#page-splash");

    if (splash) {
        splash.textContent = text;
    }
}

// ==========================================
// ORIGINAL PIXEL TEXTURES
// ==========================================

function random(seed) {

    const x = Math.sin(
        seed * 127.1 + 311.7
    ) * 43758.5453;

    return x - Math.floor(x);
}

function canvas(size = 32) {

    const c = document.createElement("canvas");

    c.width = size;
    c.height = size;

    return c;
}

function pixelTexture(name, palette, painter) {

    const c = canvas(32);
    const ctx = c.getContext("2d");

    for (let y = 0; y < 32; y += 2) {

        for (let x = 0; x < 32; x += 2) {

            const n = random(
                x + y * 32 + name.length * 73
            );

            ctx.fillStyle =
                palette[Math.floor(n * palette.length)];

            ctx.fillRect(x, y, 2, 2);
        }
    }

    if (painter) painter(ctx);

    const texture = new THREE.CanvasTexture(c);

    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.colorSpace = THREE.SRGBColorSpace;

    textures[name] = {
        texture,
        url: c.toDataURL()
    };
}


// Grass

pixelTexture("grass", [
    "#527d35",
    "#64963c",
    "#78a94b",
    "#48752d",
    "#87b452",
    "#699c40"
]);


// Dirt

pixelTexture("dirt", [
    "#785034",
    "#91613e",
    "#a06e47",
    "#69442d",
    "#856044"
]);


// Grass block sides

pixelTexture("grassSide", [
    "#785034",
    "#91613e",
    "#a06e47",
    "#69442d"
], ctx => {

    for (let x = 0; x < 32; x += 2) {

        ctx.fillStyle =
            x % 4 ? "#65963c" : "#527d35";

        ctx.fillRect(
            x, 0, 2,
            6 + Math.floor(random(x) * 6)
        );
    }
});


// Stone

pixelTexture("stone", [
    "#77797a",
    "#858889",
    "#686b6c",
    "#939596",
    "#7e8182"
], ctx => {

    ctx.fillStyle = "#666869";

    ctx.fillRect(3, 9, 9, 2);
    ctx.fillRect(18, 21, 11, 2);
    ctx.fillRect(7, 25, 6, 2);
});


// Wood

pixelTexture("wood", [
    "#76502e",
    "#8c623b",
    "#624326",
    "#9b7145"
], ctx => {

    ctx.fillStyle = "#55391f";

    ctx.fillRect(5, 0, 2, 32);
    ctx.fillRect(21, 0, 2, 32);
});


// Wooden planks

pixelTexture("planks", [
    "#aa804a",
    "#b78c53",
    "#98703e",
    "#c09961"
], ctx => {

    ctx.fillStyle = "#684825";

    for (let y = 0; y < 32; y += 8) {

        ctx.fillRect(0, y, 32, 1);

        ctx.fillRect(
            y % 16 === 0 ? 10 : 23,
            y, 1, 8
        );
    }
});


// Leaves

pixelTexture("leaves", [
    "#315c2a",
    "#477b35",
    "#568c3d",
    "#6b9c48",
    "#3b702c"
]);


// Monster skin

pixelTexture("monster", [
    "#547b37",
    "#6d9b46",
    "#8eaf59",
    "#395c2e",
    "#a3b96d"
]);


// Monster face

pixelTexture("monsterFace", [
    "#547b37",
    "#6d9b46",
    "#8eaf59",
    "#395c2e",
    "#a3b96d"
], ctx => {

    ctx.fillStyle = "#20331e";

    ctx.fillRect(5, 9, 8, 7);
    ctx.fillRect(19, 9, 8, 7);

    ctx.fillRect(12, 17, 8, 6);
    ctx.fillRect(9, 22, 14, 6);

    ctx.fillStyle = "#39512b";

    ctx.fillRect(13, 25, 6, 3);
});


// End stone

pixelTexture("endStone", [
    "#b5b18b",
    "#d0cba4",
    "#a4a17b",
    "#c3be97"
]);


// Dark stone

pixelTexture("darkStone", [
    "#211c2a",
    "#302638",
    "#18151e",
    "#3c3045"
]);


// ==========================================
// ORIGINAL BIRTHDAYCRAFT LOGO
// ==========================================

const glyphs = {

    B: ["11110","10001","10001","11110",
        "10001","10001","11110"],

    I: ["11111","00100","00100","00100",
        "00100","00100","11111"],

    R: ["11110","10001","10001","11110",
        "10100","10010","10001"],

    T: ["11111","00100","00100","00100",
        "00100","00100","00100"],

    H: ["10001","10001","10001","11111",
        "10001","10001","10001"],

    D: ["11110","10001","10001","10001",
        "10001","10001","11110"],

    A: ["01110","10001","10001","11111",
        "10001","10001","10001"],

    Y: ["10001","10001","01010","00100",
        "00100","00100","00100"],

    C: ["01111","10000","10000","10000",
        "10000","10000","01111"],

    F: ["11111","10000","10000","11110",
        "10000","10000","10000"]
};

function createLogo() {

    const text = "BIRTHDAYCRAFT";
    const scale = 7;

    const c = document.createElement("canvas");

    c.width = text.length * 6 * scale + 10;
    c.height = 10 * scale + 10;

    const ctx = c.getContext("2d");

    text.split("").forEach((letter, index) => {

        glyphs[letter].forEach((row, y) => {

            row.split("").forEach((pixel, x) => {

                if (pixel !== "1") return;

                const px =
                    index * 6 * scale + x * scale;

                const py = y * scale;

                ctx.fillStyle = "#222";

                ctx.fillRect(
                    px + 4, py + 10,
                    scale, scale
                );

                ctx.fillStyle = "#555";

                ctx.fillRect(
                    px, py + 6,
                    scale, scale
                );

                const shade = 165 + Math.floor(
                    random(px + py * 17) * 65
                );

                ctx.fillStyle =
                    `rgb(${shade},${shade},${shade})`;

                ctx.fillRect(
                    px, py,
                    scale, scale
                );
            });
        });
    });

    const img = document.createElement("img");

    img.src = c.toDataURL();
    img.alt = "BirthdayCraft";
    img.className = "logo";

    return img;
}


// ==========================================
// ORIGINAL PIXEL ITEMS
// ==========================================

function createItem(name, painter) {

    const c = canvas(32);

    painter(c.getContext("2d"));

    items[name] = c.toDataURL();
}


// Diamond

createItem("diamond", ctx => {

    ctx.fillStyle = "#207d79";

    ctx.beginPath();
    ctx.moveTo(8, 3);
    ctx.lineTo(24, 3);
    ctx.lineTo(30, 12);
    ctx.lineTo(16, 30);
    ctx.lineTo(2, 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#55d8c9";

    ctx.beginPath();
    ctx.moveTo(9, 6);
    ctx.lineTo(23, 6);
    ctx.lineTo(26, 12);
    ctx.lineTo(16, 25);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#b0fff0";

    ctx.fillRect(10, 6, 11, 3);
    ctx.fillRect(7, 10, 4, 4);
});


// Stick

createItem("stick", ctx => {

    for (let i = 0; i < 10; i++) {

        ctx.fillStyle = "#634426";

        ctx.fillRect(
            3 + i * 2,
            25 - i * 2,
            6, 6
        );

        ctx.fillStyle = "#b98b51";

        ctx.fillRect(
            4 + i * 2,
            25 - i * 2,
            3, 3
        );
    }
});


// Sword

createItem("sword", ctx => {

    for (let i = 0; i < 9; i++) {

        ctx.fillStyle = "#185f60";

        ctx.fillRect(
            9 + i * 2,
            18 - i * 2,
            7, 7
        );

        ctx.fillStyle = "#66e3d1";

        ctx.fillRect(
            10 + i * 2,
            18 - i * 2,
            4, 4
        );
    }

    ctx.fillStyle = "#785332";

    ctx.fillRect(4, 23, 7, 7);

    ctx.fillStyle = "#309e94";

    ctx.fillRect(5, 17, 5, 5);
    ctx.fillRect(10, 22, 5, 5);
    ctx.fillRect(15, 27, 5, 4);
});


// Pickaxe

createItem("pickaxe", ctx => {

    for (let i = 0; i < 10; i++) {

        ctx.fillStyle = "#81552e";

        ctx.fillRect(
            4 + i * 2,
            26 - i * 2,
            4, 4
        );
    }

    ctx.fillStyle = "#526f73";

    ctx.fillRect(9, 3, 15, 5);
    ctx.fillRect(23, 7, 5, 15);

    ctx.fillStyle = "#a9d4d2";

    ctx.fillRect(10, 3, 13, 2);
    ctx.fillRect(24, 8, 2, 12);
});


// Heart

createItem("heart", ctx => {

    const pixels = [
        "01100110",
        "11111111",
        "11111111",
        "11111111",
        "01111110",
        "00111100",
        "00011000"
    ];

    pixels.forEach((row, y) => {

        row.split("").forEach((p, x) => {

            if (p === "1") {

                ctx.fillStyle = "#711b1b";

                ctx.fillRect(
                    x * 4, y * 4, 4, 4
                );

                ctx.fillStyle = "#f13c3c";

                ctx.fillRect(
                    x * 4, y * 4, 3, 3
                );
            }
        });
    });
});


// Food

createItem("food", ctx => {

    ctx.fillStyle = "#e3c6a0";

    ctx.fillRect(3, 22, 8, 8);
    ctx.fillRect(8, 17, 7, 8);

    ctx.fillStyle = "#713a20";

    ctx.fillRect(11, 4, 17, 18);

    ctx.fillStyle = "#b87943";

    ctx.fillRect(13, 5, 13, 14);

    ctx.fillStyle = "#d89d62";

    ctx.fillRect(14, 6, 9, 4);
});


// Chest

function drawChest(open = false) {

    const c = canvas(32);
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#3f2c1c";

    ctx.fillRect(2, 12, 28, 18);

    ctx.fillStyle = "#b48243";

    ctx.fillRect(4, 14, 24, 14);

    ctx.fillStyle = "#70491f";

    ctx.fillRect(7, 14, 3, 14);
    ctx.fillRect(23, 14, 3, 14);

    ctx.fillStyle = "#3f2c1c";

    ctx.fillRect(
        2,
        open ? 1 : 5,
        28,
        open ? 8 : 10
    );

    ctx.fillStyle = "#d2a465";

    ctx.fillRect(
        4,
        open ? 2 : 7,
        24, 6
    );

    if (open) {

        ctx.fillStyle = "#ffff55";

        ctx.fillRect(14, 10, 4, 5);
        ctx.fillRect(8, 6, 3, 3);
        ctx.fillRect(23, 8, 3, 3);
    }

    ctx.fillStyle = "#ded2ac";

    ctx.fillRect(13, 14, 6, 7);

    return c.toDataURL();
}

items.chest = drawChest();
items.openChest = drawChest(true);

function item(name) {

    const img = document.createElement("img");

    img.src = items[name];
    img.alt = name;
    img.className = "item";

    return img;
}


// ==========================================
// ORIGINAL SOUND EFFECTS
// ==========================================

let audioContext;

function audio() {

    if (!soundEnabled) return null;

    if (!audioContext) {

        const AC =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AC) return null;

        audioContext = new AC();
    }

    if (audioContext.state === "suspended") {

        audioContext.resume().catch(() => {});
    }

    return audioContext;
}

function tone(
    frequency,
    duration = 0.15,
    type = "square",
    volume = 0.035,
    delay = 0
) {

    const ac = audio();

    if (!ac) return;

    const osc = ac.createOscillator();
    const gain = ac.createGain();

    const start = ac.currentTime + delay;

    osc.type = type;

    osc.frequency.setValueAtTime(
        frequency, start
    );

    gain.gain.setValueAtTime(
        volume, start
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + duration
    );

    osc.connect(gain);
    gain.connect(ac.destination);

    osc.start(start);
    osc.stop(start + duration);
}

function noise(duration, volume, frequency) {

    const ac = audio();

    if (!ac) return;

    const buffer = ac.createBuffer(
        1,
        Math.floor(ac.sampleRate * duration),
        ac.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {

        data[i] = Math.random() * 2 - 1;
    }

    const source = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();

    source.buffer = buffer;

    filter.type = "lowpass";
    filter.frequency.value = frequency;

    gain.gain.setValueAtTime(
        volume,
        ac.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        ac.currentTime + duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    source.start();
}

function sound(name) {

    switch (name) {

        case "click":
            tone(320, 0.05);
            break;

        case "fuse":
            noise(1.5, 0.12, 6500);
            break;

        case "explode":
            noise(0.9, 0.3, 650);
            tone(48, 0.7, "sine", 0.15);
            break;

        case "stone":
            noise(0.14, 0.1, 1700);
            break;

        case "orb":
            tone(760, 0.12, "sine");

            tone(
                1100, 0.15,
                "sine", 0.05, 0.08
            );
            break;

        case "levelup":

            [523, 659, 784, 1047]
                .forEach((f, i) => {

                    tone(
                        f, 0.25,
                        "triangle",
                        0.06,
                        i * 0.12
                    );
                });
            break;

        case "chest":
            noise(0.35, 0.1, 900);
            tone(180, 0.2, "triangle");
            break;

        case "hurt":
            tone(95, 0.12, "sawtooth");
            noise(0.1, 0.07, 1000);
            break;

        case "jump":
            tone(190, 0.12, "triangle");
            break;

        case "final":

            [392, 523, 659, 784, 1047]
                .forEach((f, i) => {

                    tone(
                        f, 0.6,
                        "sine",
                        0.06,
                        i * 0.22
                    );
                });
            break;
    }
}


// ==========================================
// THREE.JS RENDERER
// ==========================================

let renderer;

try {

    renderer = new THREE.WebGLRenderer({
        antialias: false
    });

} catch (error) {

    app.textContent =
        "Your browser could not start BirthdayCraft.";

    throw error;
}

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.shadowMap.enabled = true;

renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

world.appendChild(renderer.domElement);

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

function material(name, color = 0xffffff) {

    return new THREE.MeshLambertMaterial({

        map: name
            ? textures[name].texture
            : null,

        color
    });
}

function cube(
    w, h, d,
    mat,
    x, y, z,
    parent = scene
) {

    const mesh = new THREE.Mesh(

        new THREE.BoxGeometry(w, h, d),

        mat
    );

    mesh.position.set(x, y, z);

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
}

function resetScene() {

    const geometries = new Set();
    const materials = new Set();

    scene.traverse(object => {

        if (object.isMesh) {

            geometries.add(object.geometry);

            const list =
                Array.isArray(object.material)

                    ? object.material

                    : [object.material];

            list.forEach(m => materials.add(m));

            if (object.isInstancedMesh) {

                object.dispose();
            }
        }

        if (object.shadow) {

            object.shadow.dispose();
        }
    });

    geometries.forEach(g => g.dispose());
    materials.forEach(m => m.dispose());

    scene.clear();

    updateScene = () => {};

    scene.background =
        new THREE.Color(0x91bcec);

    scene.fog =
        new THREE.Fog(0x91bcec, 18, 45);

    scene.add(

        new THREE.AmbientLight(
            0xffffff,
            1.3
        )
    );

    const sun =
        new THREE.DirectionalLight(
            0xfff2dc,
            2
        );

    sun.position.set(8, 15, 6);

    sun.castShadow = true;

    sun.shadow.mapSize.set(1024, 1024);

    sun.shadow.camera.left = -15;
    sun.shadow.camera.right = 15;
    sun.shadow.camera.top = 15;
    sun.shadow.camera.bottom = -15;

    sun.shadow.bias = -0.001;

    scene.add(sun);

    camera.position.set(2.5, 2.4, 6);

    camera.lookAt(0, 1.4, 0);
}

window.addEventListener("resize", () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

renderer.setAnimationLoop(time => {

    if (renderer.domElement.hidden) return;

    updateScene(time);

    renderer.render(scene, camera);
});


// ==========================================
// 3D WORLDS
// ==========================================

function grassMaterial() {

    const side = material("grassSide");
    const top = material("grass");
    const dirt = material("dirt");

    return [
        side, side,
        top, dirt,
        side, side
    ];
}


// Optimized block floor

function floor(mat, radius = 6) {

    const size = radius * 2 + 1;

    const mesh = new THREE.InstancedMesh(

        new THREE.BoxGeometry(1, 1, 1),

        mat,

        size * size
    );

    const matrix = new THREE.Matrix4();

    let index = 0;

    for (let x = -radius; x <= radius; x++) {

        for (let z = -radius; z <= radius; z++) {

            matrix.makeTranslation(x, -0.5, z);

            mesh.setMatrixAt(index++, matrix);
        }
    }

    mesh.instanceMatrix.needsUpdate = true;

    mesh.receiveShadow = true;

    scene.add(mesh);
}

function overworld(night = false) {

    resetScene();

    const grass = grassMaterial();

    floor(grass, 8);

    // Hills

    for (let x = -8; x <= 8; x++) {

        for (let z = -8; z <= -5; z++) {

            const height = Math.floor(
                random(x * 17 + z * 23) * 3
            );

            for (let y = 0; y < height; y++) {

                cube(
                    1, 1, 1,
                    grass,
                    x, y + 0.5, z
                );
            }
        }
    }

    // Trees

    const wood = material("wood");
    const leaves = material("leaves");

    for (const [x, z] of [

        [-4, -3],
        [4, -4],
        [-5, 2],
        [6, 1],
        [-7, -5],
        [7, -6]

    ]) {

        cube(
            0.8, 3, 0.8,
            wood,
            x, 1.5, z
        );

        for (let a = -1; a <= 1; a++) {

            for (let b = -1; b <= 1; b++) {

                cube(
                    1, 1, 1,
                    leaves,
                    x + a,
                    3,
                    z + b
                );
            }
        }

        cube(
            1, 1, 1,
            leaves,
            x, 4, z
        );
    }

    if (night) {

        scene.background =
            new THREE.Color(0x111b35);

        scene.fog = null;

        scene.traverse(object => {

            if (object.isLight) {

                object.intensity *= 0.35;
            }
        });

        const star =
            new THREE.MeshBasicMaterial({
                color: 0xffffff
            });

        for (let i = 0; i < 35; i++) {

            cube(
                0.08, 0.08, 0.08,
                star,
                random(i * 3) * 30 - 15,
                random(i * 7) * 12 + 6,
                -20
            );
        }

    } else {

        const cloud =
            material(null, 0xffffff);

        for (let i = 0; i < 4; i++) {

            cube(
                4, 0.2, 2,
                cloud,
                i * 7 - 10,
                7 + i % 2,
                -12
            );
        }
    }
}

function cave() {

    resetScene();

    scene.background =
        new THREE.Color(0x292929);

    scene.fog = null;

    const stone = material("stone");

    floor(stone, 5);

    for (let x = -5; x <= 5; x++) {

        for (let y = 0; y < 5; y++) {

            cube(
                1, 1, 1,
                stone,
                x, y, -5
            );
        }
    }
}

function endWorld() {

    resetScene();

    scene.background =
        new THREE.Color(0x171122);

    scene.fog = null;

    floor(material("endStone"), 8);

    const dark = material("darkStone");

    const crystal =
        new THREE.MeshBasicMaterial({
            color: 0xe8a0ff
        });

    for (const [x, z, h] of [

        [-5, -4, 6],
        [5, -4, 8],
        [-6, -7, 9],
        [6, -7, 7]

    ]) {

        cube(
            1.2, h, 1.2,
            dark,
            x, h / 2, z
        );

        const gem = cube(
            0.65, 0.65, 0.65,
            crystal,
            x, h + 0.5, z
        );

        gem.rotation.set(
            Math.PI / 4,
            Math.PI / 4,
            0
        );
    }
}


// ==========================================
// USER INTERFACE
// ==========================================

function element(tag, text, className = "") {

    const el = document.createElement(tag);

    el.textContent = text;
    el.className = className;

    app.appendChild(el);

    return el;
}

function heading(text, className = "") {

    return element("h1", text, className);
}

function paragraph(text, className = "") {

    return element("p", text, className);
}

function button(text, action) {

    const btn = element("button", text);

    btn.onclick = () => {

        sound("click");

        action();
    };

    return btn;
}

function next(text = "Continue") {

    button(
        text,
        () => show(page + 1)
    );
}

function spacer() {

    return element(
        "div", "", "scene-space"
    );
}

function grid(columns, parent = app) {

    const el = document.createElement("div");

    el.className = "grid";

    el.style.gridTemplateColumns =
        `repeat(${columns}, 1fr)`;

    parent.appendChild(el);

    return el;
}

function toast(text, icon = "diamond") {

    const el = document.querySelector("#toast");

    clearTimeout(toastTimer);

    document.querySelector("#toast-text")
        .textContent = text;

    document.querySelector("#toast-icon")
        .replaceChildren(item(icon));

    el.hidden = false;

    sound("levelup");

    toastTimer = setTimeout(() => {

        el.hidden = true;

    }, 3500);
}

function achievement(text, icon = "diamond") {

    toast(text, icon);

    element(
        "div",
        "Achievement Unlocked!",
        "achievement"
    );

    paragraph(text);

    next();
}

function updateHUD() {

    document.querySelector("#level")
        .textContent = `LEVEL ${page}`;

    document.querySelector("#gift-counter")
        .textContent =
        `GIFTS ${unlockedGifts} / 5`;

    document.querySelector("#xp-progress")
        .style.width =
        `${unlockedGifts * 20}%`;

    document.querySelector("#xp-level")
        .textContent = unlockedGifts;
}

function updateInventory() {

    hotbar.innerHTML = "";

    const hearts =
        document.querySelector("#hearts");

    const hunger =
        document.querySelector("#hunger");

    hearts.innerHTML = "";
    hunger.innerHTML = "";

    for (let i = 0; i < 10; i++) {

        hearts.appendChild(item("heart"));

        hunger.appendChild(item("food"));
    }

    for (let i = 0; i < 9; i++) {

        const slot =
            document.createElement("div");

        slot.className = "hotbar-slot";

        if (i === 0) {

            slot.classList.add("active");

            if (page >= 5) {

                slot.appendChild(item("sword"));

            } else if (page >= 2) {

                slot.appendChild(item("pickaxe"));
            }
        }

        if (i === 1 && page >= 3) {

            slot.appendChild(item("diamond"));
        }

        hotbar.appendChild(slot);
    }
}


// ==========================================
// SAVE PROGRESS
// ==========================================

function saveProgress() {

    try {

        localStorage.setItem(

            SAVE_KEY,

            JSON.stringify({
                page,
                unlockedGifts
            })
        );

    } catch (error) {

        // Game still works without saving.
    }
}

function loadProgress() {

    try {

        return JSON.parse(
            localStorage.getItem(SAVE_KEY)
        );

    } catch (error) {

        return null;
    }
}

function clearProgress() {

    try {

        localStorage.removeItem(SAVE_KEY);

    } catch (error) {}
}


// ==========================================
// GAME ORDER
// DONNA IS THE LAST PAGE
// ==========================================

function show(number) {

    const pages = [

        welcome,           // 0
        creeper,           // 1
        diamondHunt,       // 2
        () => gift(0),     // 3
        crafting,          // 4
        () => gift(1),     // 5
        parkour,           // 6
        () => gift(2),     // 7
        mobAttack,         // 8
        () => gift(3),     // 9
        dragonFight,       // 10
        () => gift(4),     // 11
        donna              // 12 - FINAL SURPRISE
    ];

    if (
        !Number.isInteger(number) ||
        number < 0 ||
        number >= pages.length
    ) {

        number = 0;
    }

    cleanup();

    cleanup = () => {};
    updateScene = () => {};

    clearTimeout(toastTimer);

    document.querySelector("#toast").hidden = true;

    page = number;

    app.innerHTML = "";

    overlay.style.background = "#0005";

    world.style.backgroundImage = "none";

    renderer.domElement.hidden = false;

    hud.hidden =
        number === 0 || number === 12;

    inventory.hidden =
        number === 0 || number === 12;

    updateHUD();
    updateInventory();

    if (number > 0) {

        saveProgress();
    }

    pages[number]();

    updateSplash(pageSplashes[number]);
}


// ==========================================
// START MENU
// ==========================================

function welcome() {

    overworld();

    overlay.style.background = "#0004";

    updateScene = time => {

        camera.position.set(

            Math.sin(time / 18000) * 5,

            3.5,

            Math.cos(time / 18000) * 5
        );

        camera.lookAt(0, 1.2, 0);
    };

    app.appendChild(createLogo());

    element(
        "div",
        "Happy birthday beautiful!",
        "splash"
    );

    paragraph(
        "",
        "yellow"
    );

    button("Start Game", () => {

        unlockedGifts = 0;

        clearProgress();

        greeting();
    });

    const saved = loadProgress();

    if (
        saved &&
        Number.isInteger(saved.page) &&
        saved.page > 0 &&
        saved.page <= 12
    ) {

        button("Continue Game", () => {

            unlockedGifts = Math.max(
                0,
                Math.min(
                    5,
                    Number(saved.unlockedGifts) || 0
                )
            );

            show(saved.page);
        });
    }

    button("Options...", options);

    paragraph(

        "Unofficial fan project inspired by Minecraft. " +

        "Not associated with Mojang or Microsoft." +
        "#NeedALawyer",

        "disclaimer"
    );

    element(
        "div",
        "BirthdayCraft 1.0",
        "version"
    );
}


// ==========================================
// OPTIONS
// ==========================================

function options() {

    app.innerHTML = "";

    heading("Options");

    const toggle = button(

        `Sound: ${soundEnabled ? "ON" : "OFF"}`,

        () => {

            soundEnabled = !soundEnabled;

            toggle.textContent =
                `Sound: ${soundEnabled ? "ON" : "OFF"}`;

            if (soundEnabled) {

                sound("click");
            }
        }
    );

    button("Done", () => show(0));
}


// ==========================================
// BIRTHDAY GREETING
// ==========================================

function greeting() {

    app.innerHTML = "";

    app.appendChild(createLogo());

    paragraph(

        "Welcome to the game, beautiful, ris, gul, " +

        "little shit, lille lort, Steph Bosen." +

        " Inspired by your own little note game you make for me, i have hidden some gifts in the apartment." +
        " There is some small minigames you have to complete to unlock hints of where they are."
    );

    element(
        "h2",
        "Happy birthday!",
        "yellow"
    );

    paragraph(
        " 26 damnn, Can't believe you're getting this old."
    );

    paragraph(
        "Not even sure I will ever be this old." +
        "#TimeToRetire #Almost30 #OldMate #Undskyld"
    );

    paragraph("You`re the best, I love you❤️");

    button("Continue", () => show(1));
}


// ==========================================
// CREEPER MODEL
// ==========================================

function createCreeper() {

    const mob = new THREE.Group();

    const skin = material("monster");
    const face = material("monsterFace");

    const head = cube(

        1, 1, 1,

        [skin, skin, skin, skin, face, skin],

        0, 2.25, 0,

        mob
    );

    cube(
        0.85, 1.5, 0.55,
        skin,
        0, 1, 0,
        mob
    );

    for (let x of [-0.25, 0.25]) {

        for (let z of [-0.45, 0.45]) {

            cube(
                0.48, 0.65, 0.55,
                skin,
                x, 0.325, z,
                mob
            );
        }
    }

    scene.add(mob);

    return { mob, head };
}


// ==========================================
// CREEPER CHALLENGE
// ==========================================

function creeper() {

    overworld();

    overlay.style.background = "transparent";

    heading("Press the Creeper");

    const { mob, head } = createCreeper();

    camera.position.set(1.5, 2.1, 5.5);

    camera.lookAt(0, 1.4, 0);

    const area = spacer();

    let activated = false;

    let fuseTimer;
    let deathTimer;

    updateScene = time => {

        mob.rotation.y =
            Math.sin(time / 1200) * 0.15;

        head.rotation.y =
            Math.sin(time / 900) * 0.12;
    };

    function explode() {

        if (activated) return;

        activated = true;

        sound("fuse");

        const start = performance.now();

        updateScene = time => {

            const progress = Math.min(

                Math.max(
                    (time - start) / 1500,
                    0
                ),

                1
            );

            mob.scale.setScalar(

                1 + progress * 0.3
            );

            overlay.style.background =

                `rgba(255,255,255,${
                    progress * 0.2
                })`;
        };

        fuseTimer = setTimeout(() => {

            sound("explode");

            mob.visible = false;

            const particles = [];

            const colors = [

                material(null, 0xaaaaaa),
                material(null, 0xdddddd),
                material(null, 0x777777),
                material(null, 0x785034)
            ];

            for (let i = 0; i < 65; i++) {

                particles.push({

                    mesh: cube(

                        0.18, 0.18, 0.18,

                        colors[i % colors.length],

                        0, 1.4, 0
                    ),

                    vx: (Math.random() - 0.5) * 8,

                    vy: Math.random() * 6,

                    vz: (Math.random() - 0.5) * 8
                });
            }

            const start = performance.now();

            updateScene = time => {

                const t = Math.max(
                    0,
                    (time - start) / 1000
                );

                particles.forEach(p => {

                    p.mesh.position.set(

                        p.vx * t,

                        1.4 + p.vy * t - 4 * t * t,

                        p.vz * t
                    );

                    p.mesh.rotation.set(
                        t * 4,
                        t * 3,
                        t * 2
                    );
                });

                overlay.style.background =

                    `rgba(255,255,255,${
                        Math.max(0, 0.4 - t)
                    })`;
            };

            deathTimer = setTimeout(() => {

                updateScene = () => {};

                deathScreen();

            }, 850);

        }, 1500);
    }

    area.onclick = explode;

    button("Press the Creeper", explode);

    cleanup = () => {

        clearTimeout(fuseTimer);
        clearTimeout(deathTimer);
    };
}


// ==========================================
// DEATH SCREEN
// ==========================================

function deathScreen() {

    app.innerHTML = "";

    overlay.style.background =
        "rgba(170, 0, 0, 0.6)";

    hud.hidden = true;
    inventory.hidden = true;

    heading("You Died!", "death-title");

    paragraph(
        "StephyB29 was blown up by a creeper"
    );

    paragraph("Score: 0");

    const btn = button(

        "Oh, you died! I guess you couldnt move. Click here for an extra chance.",

        () => show(2)
    );

    btn.className = "extra-chance";
}


// ==========================================
// GAME 1: DIAMOND HUNT
// ==========================================

function diamondHunt() {

    cave();

    heading("Diamond Hunt", "aqua");

    paragraph(

        "Find 10 diamonds to unlock your first gift!"
    );

    let count = 0;

    const status = paragraph("0 / 10");

    const board = grid(5);

    const positions = new Set();

    while (positions.size < 10) {

        positions.add(
            Math.floor(Math.random() * 25)
        );
    }

    for (let i = 0; i < 25; i++) {

        const block =
            document.createElement("button");

        block.className = "block";

        block.style.backgroundImage =
            `url("${textures.stone.url}")`;

        block.setAttribute(

            "aria-label",

            `Mine block ${i + 1}`
        );

        board.appendChild(block);

        block.onclick = () => {

            if (
                block.disabled ||
                count === 10
            ) return;

            block.disabled = true;

            block.classList.add(
                "broken",
                "mining"
            );

            sound("stone");

            if (positions.has(i)) {

                block.appendChild(
                    item("diamond")
                );

                count++;

                sound("orb");

                status.textContent =
                    `${count} / 10`;

                if (count === 10) {

                    achievement(

                        "Diamonds! You did it, beautiful!"
                    );
                }
            }
        };
    }
}


// ==========================================
// GIFT CHESTS
// ==========================================

function gift(index) {

    renderer.domElement.hidden = true;

    world.style.backgroundImage =
        `url("${textures.planks.url}")`;

    heading("Hidden Treasure", "yellow");

    paragraph(`Gift ${index + 1} / 5`);

    const instruction = paragraph(

        "Press the chest to reveal your clue."
    );

    let opened = false;

    const chest = button("Open Chest", () => {

        if (opened) return;

        opened = true;

        chest.replaceChildren(
            item("openChest")
        );

        sound("chest");

        instruction.remove();

        unlockedGifts = Math.max(

            unlockedGifts,

            index + 1
        );

        updateHUD();
        saveProgress();

        element(
            "h2",
            "Treasure Unlocked!",
            "yellow"
        );

        paragraph(

            "You can find your birthday gift here:"
        );

        element(

            "div",

            gifts[index],

            "location"
        );

        paragraph(

            `Happy hunting, ${nicknames[index]}. ❤️`
        );

        if (index === 4) {

            paragraph(

                "All 5 gifts unlocked! But wait... " +

                "there's one more surprise.",

                "yellow"
            );

            button(

                "Unlock Final Surprise",

                () => show(12)
            );

        } else {

            next();
        }
    });

    chest.className = "chest";

    chest.replaceChildren(item("chest"));

    chest.setAttribute(
        "aria-label",
        "Open Chest"
    );
}


// ==========================================
// GAME 2: CRAFTING CHALLENGE
// ==========================================

function crafting() {

    cave();

    heading("Crafting Challenge", "aqua");

    paragraph(

        "Craft a diamond sword to unlock your second gift!"
    );

    const table = element(

        "div", "", "crafting-table"
    );

    const label = document.createElement("div");

    label.textContent = "Crafting";

    table.appendChild(label);

    const layout =
        document.createElement("div");

    layout.className = "crafting-layout";

    table.appendChild(layout);

    const board = grid(3, layout);

    const arrow =
        document.createElement("span");

    arrow.textContent = "→";

    layout.appendChild(arrow);

    const result =
        document.createElement("div");

    result.className = "crafting-result";

    layout.appendChild(result);

    const cells = Array(9).fill("");

    let selected = "diamond";
    let won = false;

    function correctRecipe() {

        return [0, 1, 2].some(i =>

            cells[i] === "diamond" &&

            cells[i + 3] === "diamond" &&

            cells[i + 6] === "stick" &&

            cells.filter(Boolean).length === 3
        );
    }

    function updateResult() {

        result.innerHTML = "";

        if (correctRecipe()) {

            result.appendChild(item("sword"));
        }
    }

    for (let i = 0; i < 9; i++) {

        const slot =
            document.createElement("button");

        slot.className = "slot";

        slot.setAttribute(

            "aria-label",

            `Crafting slot ${i + 1}`
        );

        board.appendChild(slot);

        slot.onclick = () => {

            if (won) return;

            cells[i] = selected;

            slot.innerHTML = "";

            if (selected) {

                slot.appendChild(item(selected));
            }

            sound("click");

            updateResult();
        };
    }

    const choices =
        document.createElement("div");

    choices.className = "items";

    table.appendChild(choices);

    const status =
        paragraph("Selected: Diamond");

    for (const name of [

        "diamond",
        "stick",
        ""

    ]) {

        const btn =
            document.createElement("button");

        btn.className = "slot";

        btn.setAttribute(

            "aria-label",

            name || "Remove item"
        );

        if (name === selected) {

            btn.classList.add("selected");
        }

        if (name) {

            btn.appendChild(item(name));

        } else {

            btn.textContent = "X";
        }

        btn.onclick = () => {

            if (won) return;

            selected = name;

            choices.querySelectorAll("button")

                .forEach(b => {

                    b.classList.remove("selected");
                });

            btn.classList.add("selected");

            status.textContent =

                `Selected: ${name || "Remove item"}`;

            sound("click");
        };

        choices.appendChild(btn);
    }

    const craft = button("Craft Sword", () => {

        if (won) return;

        if (correctRecipe()) {

            won = true;

            craft.disabled = true;

            achievement(

                "Diamond sword crafted!",

                "sword"
            );

        } else {

            status.textContent =

                "Hint: Two diamonds above a stick.";
        }
    });
}


// ==========================================
// GAME 3: PARKOUR CHALLENGE
// ==========================================

function parkour() {

    resetScene();

    heading("Parkour Challenge");

    paragraph(

        "Jump when the marker is inside the green zone."
    );

    let jumps = 0;
    let position = 0;
    let jumping = false;
    let finished = false;

    const status = paragraph("0 / 5");

    const grass = grassMaterial();

    for (let i = 0; i < 6; i++) {

        cube(
            1.3, 1, 1.3,
            grass,
            0, 0, -i * 2.5
        );
    }

    camera.position.set(0, 2.1, 0.4);

    camera.lookAt(0, 0.5, -4);

    spacer();

    const track = element(

        "div", "", "jump-track"
    );

    track.innerHTML = `

        <div class="jump-zone"></div>

        <div class="jump-marker"></div>
    `;

    const marker = track.lastElementChild;

    let jumpStart = 0;
    let startZ = 0;
    let successfulJump = false;

    updateScene = time => {

        if (!finished) {

            position =

                (Math.sin(time / 650) + 1) * 47.5;

            marker.style.left = `${position}%`;
        }

        if (!jumping) return;

        const progress = Math.min(

            Math.max(
                (time - jumpStart) / 650,
                0
            ),

            1
        );

        if (successfulJump) {

            camera.position.y =

                2.1 +

                Math.sin(progress * Math.PI) * 1.5;

            camera.position.z =

                startZ - progress * 2.5;

        } else {

            camera.position.y =

                2.1 +

                Math.sin(progress * Math.PI) -

                progress * progress * 5;

            camera.position.z =

                startZ - progress * 1.2;
        }

        camera.lookAt(

            0,

            camera.position.y - 1.5,

            camera.position.z - 4
        );

        if (progress === 1) {

            jumping = false;

            camera.position.y = 2.1;

            if (!successfulJump) {

                camera.position.z = startZ;

                camera.lookAt(
                    0,
                    0.5,
                    startZ - 4
                );

                status.textContent =

                    `${jumps} / 5 — Try again!`;

                return;
            }

            jumps++;

            status.textContent = `${jumps} / 5`;

            sound("orb");

            if (jumps === 5) {

                finished = true;

                jumpButton.disabled = true;

                achievement("Dayum beautiful, well done!");
            }
        }
    };

    const jumpButton = button("Jump", () => {

        if (finished || jumping) return;

        successfulJump =

            position + 2.5 >= 35 &&

            position + 2.5 <= 65;

        jumping = true;

        jumpStart = performance.now();

        startZ = camera.position.z;

        sound("jump");
    });
}


// ==========================================
// ZOMBIE MODEL
// ==========================================

function createZombie() {

    const mob = new THREE.Group();

    const skin = material("monster");
    const shirt = material(null, 0x347c85);
    const pants = material(null, 0x514471);
    const eyes = material(null, 0x25251f);

    cube(
        0.8, 0.8, 0.8,
        skin,
        0, 2.2, 0,
        mob
    );

    cube(
        0.8, 1, 0.4,
        shirt,
        0, 1.3, 0,
        mob
    );

    for (let x of [-0.2, 0.2]) {

        cube(
            0.35, 0.9, 0.4,
            pants,
            x, 0.45, 0,
            mob
        );

        cube(
            0.15, 0.12, 0.03,
            eyes,
            x, 2.3, 0.41,
            mob
        );
    }

    for (let x of [-0.55, 0.55]) {

        cube(
            0.3, 0.3, 1,
            skin,
            x, 1.65, 0.35,
            mob
        );
    }

    scene.add(mob);

    return mob;
}


// ==========================================
// TARGET DETECTION
// ==========================================

function targetClick(area, target, action) {

    const raycaster = new THREE.Raycaster();

    const pointer = new THREE.Vector2();

    area.onclick = event => {

        if (!target.visible) return;

        pointer.x =

            event.clientX /

            window.innerWidth * 2 - 1;

        pointer.y =

            -(event.clientY /

                window.innerHeight) * 2 + 1;

        raycaster.setFromCamera(
            pointer,
            camera
        );

        if (

            raycaster.intersectObject(

                target,

                true

            ).length

        ) {

            action();
        }
    };
}


// ==========================================
// GAME 4: MOB ATTACK
// ==========================================

function mobAttack() {

    overworld(true);

    heading("Mob Attack");

    paragraph("Defeat 10 zombies!");

    let kills = 0;
    let offset = 0;
    let spawnTime = performance.now();

    const status = paragraph("0 / 10");

    const zombie = createZombie();

    const area = spacer();

    camera.position.set(0, 2.1, 6);

    camera.lookAt(0, 1.5, 0);

    updateScene = time => {

        zombie.position.x =

            Math.sin(time / 750 + offset) * 1.3;

        zombie.position.z = Math.min(

            2.5,

            -2 + (time - spawnTime) / 1800
        );

        zombie.rotation.y =

            Math.sin(time / 900) * 0.15;
    };

    function attack() {

        if (kills >= 10) return;

        kills++;

        sound("hurt");

        status.textContent = `${kills} / 10`;

        if (kills === 10) {

            zombie.visible = false;

            updateScene = () => {};

            attackButton.disabled = true;

            achievement(
                "Monster Hunter!",
                "sword"
            );

        } else {

            offset += Math.PI / 2;

            spawnTime = performance.now();
        }
    }

    targetClick(area, zombie, attack);

    const attackButton =
        button("Attack", attack);
}


// ==========================================
// ENDER DRAGON MODEL
// ==========================================

function createDragon() {

    const dragon = new THREE.Group();

    const scales = material("darkStone");

    const wings =
        material(null, 0x43334e);

    const eyes =
        new THREE.MeshBasicMaterial({
            color: 0xd38bff
        });

    cube(
        1.1, 0.8, 2.4,
        scales,
        0, 0, 0,
        dragon
    );

    cube(
        0.6, 0.6, 1,
        scales,
        0, 0.2, 1.5,
        dragon
    );

    cube(
        0.9, 0.7, 0.9,
        scales,
        0, 0.3, 2.1,
        dragon
    );

    cube(
        0.7, 0.25, 0.6,
        scales,
        0, 0.1, 2.6,
        dragon
    );

    for (let x of [-0.25, 0.25]) {

        cube(
            0.2, 0.12, 0.03,
            eyes,
            x, 0.45, 2.56,
            dragon
        );
    }

    const leftWing = new THREE.Group();

    const rightWing = new THREE.Group();

    for (let i = 0; i < 3; i++) {

        cube(
            0.9, 0.08, 1.6 - i * 0.3,
            wings,
            -0.45 - i * 0.85,
            0, -i * 0.2,
            leftWing
        );

        cube(
            0.9, 0.08, 1.6 - i * 0.3,
            wings,
            0.45 + i * 0.85,
            0, -i * 0.2,
            rightWing
        );
    }

    leftWing.position.x = -0.5;
    rightWing.position.x = 0.5;

    dragon.add(leftWing, rightWing);

    for (let i = 0; i < 6; i++) {

        const size = 0.55 - i * 0.06;

        cube(
            size, size, 0.6,
            scales,
            0, 0, -1.3 - i * 0.5,
            dragon
        );
    }

    dragon.position.y = 2;

    scene.add(dragon);

    return {

        dragon,

        leftWing,

        rightWing
    };
}


// ==========================================
// GAME 5: ENDER DRAGON
// ==========================================

function dragonFight() {

    endWorld();

    heading("Ender Dragon");

    paragraph(

        "Defeat the dragon to unlock your final gift!"
    );

    let health = 15;

    const bar = element(
        "div", "", "boss-bar"
    );

    const healthBar =
        document.createElement("div");

    healthBar.className = "boss-health";

    bar.appendChild(healthBar);

    const model = createDragon();

    camera.position.set(3, 3.5, 8);

    camera.lookAt(0, 2, 0);

    const area = spacer();

    updateScene = time => {

        model.dragon.position.x =

            Math.sin(time / 900) * 1.6;

        model.dragon.position.y =

            2 + Math.sin(time / 500) * 0.4;

        model.dragon.rotation.y =

            Math.sin(time / 1300) * 0.5;

        model.leftWing.rotation.z =

            Math.sin(time / 180) * 0.4;

        model.rightWing.rotation.z =

            -Math.sin(time / 180) * 0.4;
    };

    function attack() {

        if (health <= 0) return;

        health--;

        sound("hurt");

        healthBar.style.width =

            `${health / 15 * 100}%`;

        if (health === 0) {

            model.dragon.visible = false;

            updateScene = () => {};

            attackButton.disabled = true;

            achievement(

                "The End! You defeated the dragon!",

                "sword"
            );
        }
    }

    targetClick(
        area,
        model.dragon,
        attack
    );

    const attackButton =
        button("Attack", attack);
}


// ==========================================
// DONNA - FINAL SURPRISE
// ==========================================

function donna() {

    renderer.domElement.hidden = true;

    world.style.backgroundImage =
        `url("${textures.planks.url}")`;

    overlay.style.background =
        "radial-gradient(ellipse at center, #64371455, #000d)";

    toast(
        "Yaaaayyyyy, dinner!!",
        "heart"
    );

    sound("final");

    heading(
        "GAME COMPLETED!",
        "yellow"
    );

    element(
        "h2",
        "All 5 gifts unlocked!",
        "green"
    );

    element(
        "div",
        "FINAL SURPRISE",
        "final-surprise"
    );

    element(
        "div",
        "Achievement Unlocked!",
        "achievement"
    );

    heading(
        "DONNA",
        "donna-title"
    );

    element(
        "h2",
        "Dinner",
        "yellow"
    );

    const card = element(
        "div",
        "",
        "dinner-card"
    );

    const message =
        document.createElement("p");

    message.textContent =

        "I've booked a table for us at Donna. " +

        "You can check out the menu below. " +

        "I hope there's something you'll like. ❤️";

    card.appendChild(message);

    const link = element(

        "a",

        "View Menu",

        "button"
    );

    link.href =

        "https://cofoco.dk/en/restaurant/donna#menu-dinner";

    link.target = "_blank";

    link.rel = "noopener noreferrer";

    element(

        "div",

        "♥",

        "final-heart"
    );

    paragraph(

        "You survived a Creeper (NOT!!), found diamonds, " +

        "crafted a sword and defeated the Ender Dragon."
    );

    paragraph(

        "And somehow, you're still getting older."
    );

    paragraph(

        "Happy birthday, beautiful."
    );

    element(

        "h2",

        "You're the best ❤️",

        "pink"
    );

    button(

        "Back to Main Menu",

        () => show(0)
    );
}


// ==========================================
// START BIRTHDAYCRAFT
// ==========================================

show(0);

// ==========================================
// BIRTHDAYCRAFT EXTRA FEATURES
// ==========================================

// VIBRATION

function vibrate(pattern) {
    if (typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
    }
}

const originalSound = sound;

sound = function (name) {
    originalSound(name);

    const patterns = {
        explode: [250, 100, 250],
        stone: 35,
        orb: 60,
        chest: [70, 50, 70],
        hurt: 100,
        jump: 30,
        levelup: [80, 60, 150],
        final: [100, 80, 100, 80, 300]
    };

    if (patterns[name]) {
        vibrate(patterns[name]);
    }
};


// LOADING SCREEN

function birthdayLoadingScreen() {

    app.innerHTML = "";

    renderer.domElement.hidden = true;
    hud.hidden = true;
    inventory.hidden = true;

    world.style.backgroundImage =
        `url("${textures.dirt.url}")`;

    overlay.style.background = "#0005";

    updateSplash("#Almost30");

    heading("Generating world");

    const messages = [
        "Generating birthday world...",
        "Loading 26 years of memories...",
        "Spawning StephyB29...",
        "Hiding birthday gifts...",
        "Preparing for old age..."
    ];

    const message = paragraph(messages[0]);

    const track = element("div", "", "loading-track");

    const bar = document.createElement("div");
    bar.className = "loading-fill";

    track.appendChild(bar);

    const percentage = paragraph("0%");

    let progress = 0;

    const timer = setInterval(() => {

        progress += 1;

        bar.style.width = progress + "%";

        percentage.textContent = progress + "%";

        message.textContent = messages[
            Math.min(
                messages.length - 1,
                Math.floor(progress / 20)
            )
            ];

        if (progress >= 100) {

            clearInterval(timer);

            renderer.domElement.hidden = false;

            world.style.backgroundImage = "none";

            overlay.style.background = "#0005";

            sound("levelup");

            greeting();
        }

    }, 40);
}


// PERSONAL END POEM

function birthdayEndPoem() {

    cleanup();

    cleanup = () => {};
    updateScene = () => {};

    app.innerHTML = "";

    renderer.domElement.hidden = true;

    hud.hidden = true;
    inventory.hidden = true;

    world.style.backgroundImage = "none";

    overlay.style.background = "#08080d";

    updateSplash("");

    window.scrollTo(0, 0);

    const title = heading("THE END");

    title.className = "poem-title";

    const poem = [
        "I see the player you mean.",
        "StephyB29?",
        "Yes. She survived the adventure.",
        "She is 26 now.",
        "Damn. That's old.",
        "She found all five gifts.",
        "But there is something she hasn't found yet.",
        "Someone has one more surprise for her.",
        "Her adventure isn't over yet."
    ];

    const container = element(
        "div", "", "end-poem"
    );

    poem.forEach((line, index) => {

        const text = document.createElement("p");

        text.textContent = line;

        text.className =
            index % 2 === 0
                ? "poem-aqua"
                : "poem-green";

        text.style.animationDelay =
            index * 0.8 + "s";

        container.appendChild(text);
    });

    const continueButton = button(
        "Continue",
        () => show(12)
    );

    continueButton.classList.add(
        "poem-continue"
    );
}


// CONNECT NEW FEATURES TO EXISTING GAME

app.addEventListener("click", event => {

    const clickedButton =
        event.target.closest("button");

    if (!clickedButton) return;

    const text = clickedButton.textContent.trim();

    if (text === "Start Game") {

        event.preventDefault();
        event.stopImmediatePropagation();

        unlockedGifts = 0;

        clearProgress();

        sound("click");

        birthdayLoadingScreen();
    }

    if (text === "Unlock Final Surprise") {

        event.preventDefault();
        event.stopImmediatePropagation();

        sound("levelup");

        birthdayEndPoem();
    }

}, true);

// ==========================================
// HUND - PERSONAL COMPANION
// ==========================================

let hundTamed = false;
let hundChatTimers = [];

const HUND_SAVE_KEY = "birthdaycraft-hund";

try {
    hundTamed =
        localStorage.getItem(HUND_SAVE_KEY) === "true";
} catch (error) {}


// ORIGINAL PIXEL WOLF

function createHundImage(tamed = true) {

    const c = document.createElement("canvas");

    c.width = 48;
    c.height = 40;

    const ctx = c.getContext("2d");

    function block(color, x, y, w, h) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, w, h);
    }

    // Shadow
    block("#0004", 5, 35, 37, 3);

    // Tail
    block("#929292", 35, 9, 5, 14);
    block("#dddddd", 36, 8, 4, 10);

    // Body
    block("#999999", 17, 17, 22, 14);
    block("#dddddd", 17, 15, 22, 12);
    block("#eeeeee", 18, 15, 20, 4);

    // Legs
    block("#bbbbbb", 18, 27, 5, 9);
    block("#eeeeee", 24, 27, 5, 9);
    block("#bbbbbb", 32, 27, 5, 9);
    block("#eeeeee", 37, 27, 5, 9);

    // Ears
    block("#888888", 5, 3, 5, 10);
    block("#888888", 17, 3, 5, 10);

    block("#dddddd", 6, 3, 4, 7);
    block("#dddddd", 17, 3, 4, 7);

    // Head
    block("#aaaaaa", 3, 10, 21, 18);
    block("#eeeeee", 3, 9, 20, 16);
    block("#ffffff", 4, 10, 17, 4);

    // Eyes
    block("#222222", 6, 15, 3, 3);
    block("#222222", 17, 15, 3, 3);

    // Snout
    block("#bbbbbb", 6, 20, 13, 8);
    block("#eeeeee", 6, 19, 13, 5);
    block("#222222", 10, 20, 5, 3);

    // Red collar
    if (tamed) {
        block("#a51d1d", 20, 17, 5, 13);
        block("#ed3535", 20, 17, 3, 12);
        block("#eac65b", 21, 26, 3, 3);
    }

    const img = document.createElement("img");

    img.src = c.toDataURL();
    img.alt = "Hund";
    img.draggable = false;

    return img;
}


// ORIGINAL BARK SOUND

function hundBark() {

    noise(0.12, 0.07, 850);
    tone(180, 0.13, "triangle", 0.06);

    tone(
        135,
        0.15,
        "triangle",
        0.05,
        0.12
    );
}


// PIXEL HEARTS

function hundHearts(parent) {

    for (let i = 0; i < 5; i++) {

        const heart = item("heart");

        heart.className = "hund-heart";

        heart.style.left =
            `${15 + Math.random() * 70}%`;

        heart.style.animationDelay =
            `${i * 0.12}s`;

        parent.appendChild(heart);

        setTimeout(() => heart.remove(), 2000);
    }
}


// COMPANION DISPLAY

const hundCompanion =
    document.createElement("button");

hundCompanion.id = "hund-companion";

hundCompanion.hidden = true;

hundCompanion.setAttribute(
    "aria-label",
    "Pet Hund"
);

const hundName =
    document.createElement("span");

hundName.className = "hund-name";
hundName.textContent = "Hund";

hundCompanion.appendChild(hundName);

const hundImage = createHundImage();

hundImage.className = "hund-image";

hundCompanion.appendChild(hundImage);

document.body.appendChild(hundCompanion);

hundCompanion.onclick = () => {

    hundBark();

    hundHearts(hundCompanion);

    hundImage.classList.remove("hund-happy");

    void hundImage.offsetWidth;

    hundImage.classList.add("hund-happy");
};


// ==========================================
// MINECRAFT CHAT
// ==========================================

const birthdayChat =
    document.createElement("div");

birthdayChat.id = "birthday-chat";

birthdayChat.setAttribute(
    "aria-live",
    "polite"
);

document.body.appendChild(birthdayChat);


function chatMessage(text, system = false) {

    const message =
        document.createElement("div");

    message.className =
        system ? "chat-system" : "chat-player";

    message.textContent = text;

    birthdayChat.appendChild(message);

    setTimeout(() => {

        message.classList.add("chat-fade");

        setTimeout(() => message.remove(), 800);

    }, 10000);
}


function clearHundChat() {

    hundChatTimers.forEach(clearTimeout);

    hundChatTimers = [];

    birthdayChat.replaceChildren();
}


function karstenChat() {

    clearHundChat();

    chatMessage(
        "Karsten joined the game",
        true
    );

    hundChatTimers.push(

        setTimeout(() => {

            chatMessage(
                "<Karsten> I don't know how to breed baby pigs."
            );

        }, 2000),

        setTimeout(() => {

            chatMessage(
                "Karsten left the game",
                true
            );

        }, 6500)
    );
}


// ==========================================
// TAME HUND
// ==========================================

function tameHundScreen() {

    cleanup();

    cleanup = () => {};
    updateScene = () => {};

    app.innerHTML = "";

    overworld();

    renderer.domElement.hidden = false;

    world.style.backgroundImage = "none";

    overlay.style.background = "#0004";

    hud.hidden = true;
    inventory.hidden = true;

    hundCompanion.hidden = true;

    updateSplash("#Hund");

    window.scrollTo(0, 0);

    heading("A New Friend!", "yellow");

    paragraph(
        "You found a lonely wolf."
    );

    paragraph(
        "Give him a bone to tame him."
    );

    const wolfArea = element(
        "div",
        "",
        "hund-taming"
    );

    const wolf = createHundImage(false);

    wolfArea.appendChild(wolf);

    const tameButton = button(
        "Give Bone",
        () => {

            if (hundTamed) return;

            hundTamed = true;

            try {

                localStorage.setItem(
                    HUND_SAVE_KEY,
                    "true"
                );

            } catch (error) {}

            wolf.replaceWith(
                createHundImage(true)
            );

            hundHearts(wolfArea);

            hundBark();

            toast("Best Friends Forever!", "heart");

            tameButton.remove();

            element(
                "h2",
                "Meet Hund!",
                "green"
            );

            paragraph(
                "Hund will follow you on your adventure."
            );

            button("Continue", () => {

                show(2);

                karstenChat();
            });
        }
    );
}


// ==========================================
// CONNECT HUND TO THE GAME
// ==========================================

const originalHundDeathScreen = deathScreen;

deathScreen = function () {

    originalHundDeathScreen();

    const extraChance =
        app.querySelector(".extra-chance");

    if (extraChance) {

        extraChance.onclick = () => {

            sound("click");

            hundTamed = false;

            try {
                localStorage.removeItem(HUND_SAVE_KEY);
            } catch (error) {}

            tameHundScreen();
            }
        };
};


const originalHundShow = show;

show = function (number) {

    originalHundShow(number);

    hundCompanion.hidden =
        !hundTamed || page < 2;

    if (page === 0) {

        clearHundChat();
    }
};


// RESET HUND WHEN STARTING A NEW GAME

app.addEventListener("click", event => {

    const clickedButton =
        event.target.closest("button");

    if (!clickedButton) return;

    if (
        clickedButton.textContent.trim()
        === "Start Game"
    ) {

        hundTamed = false;

        hundCompanion.hidden = true;

        clearHundChat();

        try {

            localStorage.removeItem(
                HUND_SAVE_KEY
            );

        } catch (error) {}
    }

    if (
        clickedButton.textContent.trim()
        === "Unlock Final Surprise"
    ) {

        hundCompanion.hidden = true;

        clearHundChat();
    }

}, true);

// ==========================================
// SECRET ACHIEVEMENT - WHO'S A GOOD BOY?
// ==========================================

let hundPets = 0;

try {
    hundPets = Number(
        localStorage.getItem("birthdaycraft-hund-pets")
    ) || 0;
} catch (error) {}

hundCompanion.addEventListener("click", () => {

    hundPets++;

    try {
        localStorage.setItem(
            "birthdaycraft-hund-pets",
            hundPets
        );
    } catch (error) {}

    if (hundPets === 10) {

        toast("Who's a Good Boy?", "heart");

        hundHearts(hundCompanion);

        setTimeout(() => {

            hundBark();
            hundHearts(hundCompanion);

        }, 500);

        chatMessage(
            "<Hund> Bark, Bark! ❤️"
        );
    }
});


// ==========================================
// FAKE GAME CRASH
// ==========================================

let fakeCrashShown = false;

function fakeGameCrash() {

    if (fakeCrashShown) return;

    fakeCrashShown = true;

    const crash = document.createElement("div");

    crash.id = "fake-crash";

    crash.innerHTML = `
        <h1>GAME CRASHED!</h1>

        <p>An unexpected error occurred.</p>

        <div class="crash-details">

            <p class="crash-error">
                Error code: PLAYER_TOO_OLD
            </p>

            <p>Player: StephyB29</p>

            <p>Age: 26</p>

            <p>
                Reason: Player is approaching 30.
            </p>

        </div>

        <p class="yellow">
            Attempting to recover...
        </p>

        <div class="crash-track">
            <div class="crash-progress"></div>
        </div>

        <p id="crash-joke"></p>
    `;

    document.body.appendChild(crash);

    sound("hurt");

    const progress =
        crash.querySelector(".crash-progress");

    const joke =
        crash.querySelector("#crash-joke");

    requestAnimationFrame(() => {

        requestAnimationFrame(() => {

            progress.style.width = "100%";

        });
    });

    setTimeout(() => {

        joke.textContent =
            "Just kidding, beautiful. ❤️";

        joke.style.color = "#75ff55";

        sound("levelup");

    }, 3000);

    setTimeout(() => {

        crash.remove();

    }, 5000);
}


// SHOW FAKE CRASH AFTER GIFT 3

const showBeforeFakeCrash = show;

show = function (number) {

    showBeforeFakeCrash(number);

    if (number === 8 && !fakeCrashShown) {

        fakeGameCrash();
    }
};


// RESET SECRET EVENTS ON NEW GAME

app.addEventListener("click", event => {

    const btn = event.target.closest("button");

    if (!btn) return;

    if (btn.textContent.trim() === "Start Game") {

        fakeCrashShown = false;
        hundPets = 0;

        try {
            localStorage.removeItem(
                "birthdaycraft-hund-pets"
            );
        } catch (error) {}
    }

}, true);

// ==========================================
// SKILL ISSUE ACHIEVEMENT
// ==========================================

const deathScreenBeforeSkillIssue = deathScreen;

deathScreen = function () {

    deathScreenBeforeSkillIssue();

    toast("Skill Issue", "heart");

    paragraph("Die to a Creeper.", "yellow");
};


// ==========================================
// ALANA - VAPE CONFISCATION
// ==========================================

let alanaVisited = false;

function alanaInspection() {

    if (alanaVisited) return;

    alanaVisited = true;

    const inspection = document.createElement("div");

    inspection.id = "alana-inspection";

    inspection.innerHTML = `
        <h1 class="yellow">Inventory Inspection</h1>

        <div class="alana-villager">
            <div class="alana-head">
                <div class="alana-eyebrow"></div>
                <div class="alana-eye left"></div>
                <div class="alana-eye right"></div>
                <div class="alana-nose"></div>
            </div>

            <div class="alana-body">
                <div class="alana-arms"></div>
            </div>

            <div class="alana-legs"></div>
        </div>

        <h2>Alana</h2>

        <p id="alana-dialogue">
            Hmm... What's that in your inventory?
        </p>

        <div id="alana-vape">VAPE</div>

        <button id="alana-button">
            It's nothing...
        </button>
    `;

    document.body.appendChild(inspection);

    const dialogue =
        inspection.querySelector("#alana-dialogue");

    const vape =
        inspection.querySelector("#alana-vape");

    const btn =
        inspection.querySelector("#alana-button");

    // Original villager-inspired sound
    tone(130, 0.25, "triangle", 0.06);

    let confiscated = false;

    btn.onclick = () => {

        sound("click");

        if (!confiscated) {

            confiscated = true;

            vape.classList.add("vape-confiscated");

            dialogue.textContent =
                "No vaping on my watch.";

            const warning =
                document.createElement("h2");

            warning.textContent =
                "Vape confiscated!";

            warning.style.color = "#ff5555";

            dialogue.after(warning);

            tone(100, 0.3, "triangle", 0.06);

            btn.textContent = "Fine, Alana...";

        } else {

            inspection.remove();

            chatMessage(
                "<Alana> #StopVaping"
            );

            toast("Vape Confiscated!", "heart");
        }
    };
}


// ==========================================
// SHOW ALANA AFTER THE FIRST GIFT
// ==========================================

const showBeforeAlana = show;

show = function (number) {

    showBeforeAlana(number);

    if (number === 4 && !alanaVisited) {

        alanaInspection();
    }
};


// RESET ON NEW GAME

app.addEventListener("click", event => {

    const btn = event.target.closest("button");

    if (!btn) return;

    if (btn.textContent.trim() === "Start Game") {

        alanaVisited = false;
    }

}, true);

// ==========================================
// POTION OF BAD DECISIONS
// ==========================================

let potionEventCompleted = false;

function badDecisionsPotion(onContinue) {

    const screen = document.createElement("div");

    screen.id = "potion-event";

    screen.innerHTML = `
        <h1 class="yellow">A Mysterious Potion</h1>

        <div class="birthday-potion">
            <div class="potion-cork"></div>
            <div class="potion-neck"></div>
            <div class="potion-bottle">
                <div class="potion-liquid"></div>
                <div class="potion-shine"></div>
            </div>
        </div>

        <h2 class="potion-title">
            Potion of Bad Decisions
        </h2>

        <p id="potion-dialogue">
            "I'm only having one drink."
        </p>

        <div id="potion-effects"></div>

        <button id="drink-potion">
            Drink Potion
        </button>

        <button id="skip-potion">
            No thanks
        </button>
    `;

    document.body.appendChild(screen);

    const drinkButton =
        screen.querySelector("#drink-potion");

    const skipButton =
        screen.querySelector("#skip-potion");

    const dialogue =
        screen.querySelector("#potion-dialogue");

    const effects =
        screen.querySelector("#potion-effects");

    const bottle =
        screen.querySelector(".birthday-potion");

    function finishPotionEvent() {

        potionEventCompleted = true;

        screen.remove();

        onContinue();
    }

    skipButton.onclick = () => {

        finishPotionEvent();

        toast("Responsible Adult", "heart");
    };

    drinkButton.onclick = () => {

        drinkButton.disabled = true;

        skipButton.remove();

        sound("click");

        bottle.classList.add("potion-drinking");

        dialogue.textContent =
            "One drink later...";

        effects.innerHTML = `
            <p>Nausea III</p>
            <p>Balance -100%</p>
            <p>Hangover XXVI</p>
        `;

        screen.classList.add("potion-dizzy");

        drinkButton.textContent =
            "Oh no...";

        setTimeout(() => {

            screen.classList.remove("potion-dizzy");

            screen.querySelector("h1").textContent =
                "Sharon has entered the chat";

            dialogue.textContent =
                "Steph, haven't you had enough to drink?";

            bottle.style.opacity = "0";

            effects.innerHTML = `
                <h2 style="color:#ff5555">
                    Potion confiscated!
                </h2>

                <p>Sharon: Drink some water.</p>

                <div class="birthday-water">
                    <div class="water-liquid"></div>
                </div>
            `;

            tone(130, 0.3, "triangle", 0.06);

            drinkButton.disabled = false;

            drinkButton.textContent =
                "Drink Water";

            drinkButton.onclick = () => {

                sound("levelup");

                finishPotionEvent();

                toast("Just One Drink", "heart");

                if (typeof chatMessage === "function") {

                    chatMessage(
                        "<Sharon> She said she was only having one drink."
                    );

                    setTimeout(() => {

                        chatMessage(
                            "<Sharon> Is she drinking again?"
                        );

                    }, 2000);
                }
            };

        }, 3500);
    };
}


// ==========================================
// TRIGGER BEFORE GIFT 3
// ==========================================

const showBeforePotion = show;

show = function (number) {

    if (number === 7 && !potionEventCompleted) {

        badDecisionsPotion(() => {

            showBeforePotion(number);
        });

        return;
    }

    showBeforePotion(number);
};


// RESET WHEN RETURNING TO MAIN MENU

const showBeforePotionReset = show;

show = function (number) {

    if (number === 0) {

        potionEventCompleted = false;
    }

    showBeforePotionReset(number);
};

// ==========================================
// OSCAR - VEGEMITE INCIDENT
// ==========================================

let vegemiteEventCompleted = false;

function oscarVegemiteEvent(onContinue) {

    const screen = document.createElement("div");

    screen.id = "vegemite-event";

    screen.innerHTML = `
        <h1 class="yellow">Villager Trading</h1>

        <div class="alana-villager">
            <div class="alana-head">
                <div class="alana-eyebrow"></div>
                <div class="alana-eye left"></div>
                <div class="alana-eye right"></div>
                <div class="alana-nose"></div>
            </div>

            <div class="alana-body">
                <div class="alana-arms"></div>
            </div>

            <div class="alana-legs"></div>
        </div>

        <h2>Oscar</h2>

        <p id="oscar-dialogue">
            Oh, you have something for me?
        </p>

        <div class="vegemite-jar">
            <div class="vegemite-lid"></div>

            <div class="vegemite-label">
                <span>VEGEMITE</span>
                <small>AUSTRALIA</small>
            </div>
        </div>

        <h2 id="vegemite-penalty"></h2>

        <p id="vegemite-gifts">
            GIFTS ${unlockedGifts} / 5
        </p>

        <button id="vegemite-button">
            Give Vegemite
        </button>
    `;

    document.body.appendChild(screen);

    const dialogue =
        screen.querySelector("#oscar-dialogue");

    const jar =
        screen.querySelector(".vegemite-jar");

    const penalty =
        screen.querySelector("#vegemite-penalty");

    const counter =
        screen.querySelector("#vegemite-gifts");

    const btn =
        screen.querySelector("#vegemite-button");

    const originalGifts = unlockedGifts;

    tone(130, 0.25, "triangle", 0.06);

    btn.onclick = () => {

        btn.disabled = true;

        sound("click");

        jar.classList.add("vegemite-eaten");

        dialogue.textContent =
            "Hmm...";

        btn.textContent =
            "Oscar is tasting Vegemite...";

        setTimeout(() => {

            sound("hurt");

            dialogue.textContent =
                "What the actual fuck is this?";

            screen.classList.add("oscar-angry");

            penalty.textContent =
                "-1 Birthday Gift";

            penalty.style.color = "#ff5555";

            counter.textContent =
                `GIFTS ${Math.max(0, originalGifts - 1)} / 5`;

            btn.textContent =
                "I'm sorry...";

            btn.disabled = false;

            btn.onclick = () => {

                sound("click");

                screen.classList.remove("oscar-angry");

                dialogue.textContent =
                    "Never give a Danish villager Vegemite.";

                btn.textContent =
                    "Please give my gift back";

                btn.onclick = () => {

                    dialogue.textContent =
                        "Fine. Only because it's your birthday and I love you.";

                    penalty.textContent =
                        "+1 Birthday Gift";

                    penalty.style.color = "#75ff55";

                    counter.textContent =
                        `GIFTS ${originalGifts} / 5`;

                    sound("levelup");

                    btn.textContent =
                        "Continue ❤️";

                    btn.onclick = () => {

                        vegemiteEventCompleted = true;

                        screen.remove();

                        onContinue();

                        toast(
                            "International Incident",
                            "heart"
                        );

                        if (
                            typeof chatMessage === "function"
                        ) {

                            chatMessage(
                                "<Oscar> Vegemite is a crime."
                            );

                            setTimeout(() => {

                                chatMessage(
                                    "<Karsten> What is Vegemite?"
                                );

                            }, 2000);
                        }
                    };
                };
            };

        }, 1500);
    };
}


// ==========================================
// TRIGGER AFTER GIFT 2
// ==========================================

const showBeforeVegemite = show;

show = function (number) {

    if (number === 0) {

        vegemiteEventCompleted = false;
    }

    if (number === 6 && !vegemiteEventCompleted) {

        oscarVegemiteEvent(() => {

            showBeforeVegemite(number);
        });

        return;
    }

    showBeforeVegemite(number);
};

// ==========================================
// DANISH LANGUAGE TEST
// ==========================================

let danishTestCompleted = false;

function danishLanguageTest(onContinue) {

    const questions = [
        {
            question: "What does 'lille lort' mean?",
            answers: [
                "Little shit",
                "Little love",
                "Little dog"
            ],
            correct: 0
        },
        {
            question: "What does 'jeg elsker dig' mean?",
            answers: [
                "I hate you",
                "I love you",
                "I miss you"
            ],
            correct: 1
        },
        {
            question: "What does 'rød' mean?",
            answers: [
                "Yellow",
                "Green",
                "Red"
            ],
            correct: 2
        },
        {
            question: "What does 'undskyld' mean?",
            answers: [
                "Sorry",
                "Goodbye",
                "Thank you"
            ],
            correct: 0
        },
        {
            question: "What does 'du er gammel' mean?",
            answers: [
                "You are beautiful",
                "You are old",
                "You are hungry"
            ],
            correct: 1
        }
    ];

    let currentQuestion = 0;

    const screen = document.createElement("div");

    screen.id = "danish-test";

    document.body.appendChild(screen);

    function renderQuestion() {

        const q = questions[currentQuestion];

        screen.innerHTML = `
            <div class="danish-flag"></div>

            <h1 class="yellow">
                Danish Language Test
            </h1>

            <p>
                Question ${currentQuestion + 1} / 5
            </p>

            <div class="danish-progress">
                <div style="width:${currentQuestion * 20}%"></div>
            </div>

            <h2>${q.question}</h2>

            <div id="danish-answers"></div>

            <p id="danish-feedback"></p>
        `;

        const answers =
            screen.querySelector("#danish-answers");

        const feedback =
            screen.querySelector("#danish-feedback");

        q.answers.forEach((answer, index) => {

            const btn = document.createElement("button");

            btn.textContent = answer;

            answers.appendChild(btn);

            btn.onclick = () => {

                if (index === q.correct) {

                    sound("orb");

                    currentQuestion++;

                    if (currentQuestion === questions.length) {

                        finishDanishTest();

                    } else {

                        renderQuestion();
                    }

                } else {

                    sound("hurt");

                    feedback.textContent =
                        "Wrong! Your Danish boyfriend is disappointed.";

                    feedback.style.color = "#ff5555";

                    btn.disabled = true;

                    btn.style.opacity = "0.5";
                }
            };
        });
    }

    function finishDanishTest() {

        screen.innerHTML = `
            <div class="danish-flag"></div>

            <h1 class="green">
                TEST PASSED!
            </h1>

            <h2 class="yellow">
                Almost Danish
            </h2>

            <p>
                You are now officially 1% Danish.
            </p>

            <p>
                Your Danish boyfriend is proud of you.
            </p>

            <p>
                Unfortunately, you're still Australian.
            </p>

            <button id="danish-continue">
                Continue
            </button>
        `;

        sound("levelup");

        screen.querySelector("#danish-continue").onclick = () => {

            danishTestCompleted = true;

            screen.remove();

            onContinue();

            toast("Almost Danish", "heart");
        };
    }

    renderQuestion();
}


// ==========================================
// SECRET GROUP CHAT
// ==========================================

let secretGroupChatShown = false;

function secretGroupChat() {

    if (secretGroupChatShown) return;

    if (typeof chatMessage !== "function") return;

    secretGroupChatShown = true;

    const messages = [
        ["Sharon joined the game", true],
        ["<Sharon> Has she been drinking?", false],
        ["<Alana> I've already taken her vape.", false],
        ["<Oscar> She fed me Vegemite.", false],
        ["<Hund> Woof.", false]
    ];

    messages.forEach(([message, system], index) => {

        setTimeout(() => {

            chatMessage(message, system);

        }, index * 2200);
    });
}


// ==========================================
// TRIGGER EVENTS
// ==========================================

const showBeforeDanishTest = show;

show = function (number) {

    if (number === 0) {

        danishTestCompleted = false;

        secretGroupChatShown = false;
    }

    // Danish test after Gift 4

    if (number === 10 && !danishTestCompleted) {

        danishLanguageTest(() => {

            showBeforeDanishTest(number);
        });

        return;
    }

    showBeforeDanishTest(number);

    // Secret chat after Gift 5

    if (number === 11) {

        secretGroupChat();
    }
};

// ==========================================
// ADVENTURE STATISTICS
// ==========================================

let adventureStatisticsShown = false;

function adventureStatistics(onContinue) {

    const screen = document.createElement("div");

    screen.id = "adventure-statistics";

    const statistics = [
        ["Age", "26"],
        ["Gifts unlocked", `${unlockedGifts} / 5`],
        ["Vapes confiscated", "1"],
        ["Vegemite incidents", "1"],
        ["Bad decisions", "Too many"],
        ["Danish proficiency", "1%"],
        ["Times annoyed Oscar", "∞ (Kidding)"],
        ["Years until 30", "4"]
    ];

    screen.innerHTML = `
        <h1 class="yellow">
            Adventure Statistics
        </h1>

        <p class="statistics-player">
            Player: StephyB29
        </p>

        <div class="statistics-table">

            ${statistics.map(([label, value], index) => `
                <div class="statistics-row"
                     style="animation-delay:${index * 0.2}s">

                    <span>${label}</span>

                    <strong>${value}</strong>

                </div>
            `).join("")}

        </div>

        <h2 class="green">
            Adventure Completed!
        </h2>

        <button id="statistics-continue">
            Continue
        </button>
    `;

    document.body.appendChild(screen);

    sound("levelup");

    screen.querySelector("#statistics-continue").onclick = () => {

        sound("click");

        adventureStatisticsShown = true;

        screen.remove();

        onContinue();
    };
}


// ==========================================
// SHOW STATISTICS BEFORE DONNA
// ==========================================

const showBeforeStatistics = show;

show = function (number) {

    if (number === 0) {

        adventureStatisticsShown = false;
    }

    if (number === 12 && !adventureStatisticsShown) {

        adventureStatistics(() => {

            showBeforeStatistics(number);
        });

        return;
    }

    showBeforeStatistics(number);
};

// ==========================================
// BIRTHDAY VILLAGER
// ==========================================

function birthdayVillagerHTML() {

    return `
        <div class="alana-villager">
            <div class="birthday-party-hat"></div>

            <div class="alana-head">
                <div class="alana-eyebrow"></div>
                <div class="alana-eye left"></div>
                <div class="alana-eye right"></div>
                <div class="alana-nose"></div>
            </div>

            <div class="alana-body">
                <div class="alana-arms"></div>
            </div>

            <div class="alana-legs"></div>
        </div>
    `;
}

const birthdayVillager = document.createElement("div");

birthdayVillager.id = "birthday-villager";
birthdayVillager.hidden = true;

birthdayVillager.innerHTML = birthdayVillagerHTML();

document.body.appendChild(birthdayVillager);

let birthdayVillagerTimer;

const birthdayVillagerMessages = [
    "Happy birthday, StephyB29!",
    "Hmm... 26 emeralds for a birthday cake?",
    "Happy birthday, old mate!",
    "Only four years until 30!",
    "Tranquillo!",
    "Happy birthday, little lort!",
    "Hmmmmmm."
];

birthdayVillager.onclick = () => {

    tone(130, 0.3, "triangle", 0.06);

    const message = birthdayVillagerMessages[
        Math.floor(
            Math.random() * birthdayVillagerMessages.length
        )
        ];

    if (typeof chatMessage === "function") {

        chatMessage("<Birthday Villager> " + message);
    }

    const colors = [
        "#ff5555",
        "#ffff55",
        "#55ffff",
        "#75ff55",
        "#ff55ff"
    ];

    for (let i = 0; i < 30; i++) {

        const confetti = document.createElement("div");

        confetti.className = "villager-confetti";

        confetti.style.left = Math.random() * 100 + "vw";

        confetti.style.background =
            colors[Math.floor(Math.random() * colors.length)];

        confetti.style.animationDelay =
            Math.random() * 0.5 + "s";

        document.body.appendChild(confetti);

        setTimeout(() => confetti.remove(), 2500);
    }

    birthdayVillager.hidden = true;
};

function spawnBirthdayVillager() {

    if (page < 2 || page >= 12) return;

    birthdayVillager.hidden = false;

    clearTimeout(birthdayVillagerTimer);

    birthdayVillagerTimer = setTimeout(() => {

        birthdayVillager.hidden = true;

    }, 10000);
}

const showBeforeBirthdayVillager = show;

show = function (number) {

    clearTimeout(birthdayVillagerTimer);

    birthdayVillager.hidden = true;

    showBeforeBirthdayVillager(number);

    if (number >= 2 && number <= 11) {

        if (Math.random() < 0.4) {

            birthdayVillagerTimer = setTimeout(
                spawnBirthdayVillager,
                3000
            );
        }
    }
};

// ==========================================
// MINEDATE - MINECRAFT TINDER
// ==========================================

let mineDateCompleted = false;

function mineDate(onContinue) {

    const profiles = [
        {
            name: "Emerald Guy",
            age: 32,
            bio: "Looking for someone with at least 64 emeralds.",
            distance: "2 blocks away"
        },
        {
            name: "Farmer Villager",
            age: 28,
            bio: "I love potatoes and long walks through the village.",
            distance: "15 blocks away"
        },
        {
            name: "Australian Villager",
            age: 29,
            bio: "Vegemite enthusiast.",
            distance: "16,000 km away"
        },
        {
            name: "Oscar",
            age: 24,
            bio: "Danish. Hates Vegemite. Already in love with you.",
            distance: "Closer than you think."
        }
    ];

    let currentProfile = 0;

    const screen = document.createElement("div");

    screen.id = "minedate";

    document.body.appendChild(screen);

    function renderProfile() {

        const profile = profiles[currentProfile];

        screen.innerHTML = `
            <h1 class="minedate-logo">
                ♥ MineDate
            </h1>

            <p>Find your perfect match</p>

            <div class="minedate-card">

                <div class="minedate-photo">
                    ${birthdayVillagerHTML()}
                </div>

                <h2>${profile.name}, ${profile.age}</h2>

                <p class="minedate-distance">
                    ${profile.distance}
                </p>

                <p>${profile.bio}</p>

            </div>

            <div class="minedate-actions">

                <button id="minedate-nope">
                    ✕ Nope
                </button>

                <button id="minedate-like">
                    ♥ Like
                </button>

            </div>

            <p id="minedate-feedback"></p>
        `;

        // Remove birthday hat from dating profiles
        screen.querySelector(".birthday-party-hat").remove();

        const feedback =
            screen.querySelector("#minedate-feedback");

        screen.querySelector("#minedate-nope").onclick = () => {

            sound("click");

            if (currentProfile === profiles.length - 1) {

                sound("hurt");

                feedback.textContent =
                    "Error: You cannot reject your boyfriend.";

                return;
            }

            currentProfile++;

            renderProfile();
        };

        screen.querySelector("#minedate-like").onclick = () => {

            sound("click");

            if (currentProfile === profiles.length - 1) {

                showMatch();

            } else {

                currentProfile++;

                renderProfile();

                screen.querySelector(
                    "#minedate-feedback"
                ).textContent =
                    "No match. Try again.";
            }
        };
    }

    function showMatch() {

        sound("levelup");

        screen.innerHTML = `
            <h1 class="minedate-logo">
                ♥ MineDate
            </h1>

            <h1 class="green">
                IT'S A MATCH!
            </h1>

            <div class="minedate-heart">
                ❤️
            </div>

            <h2>StephyB29 & Oscar</h2>

            <p>
                You have already unlocked this boyfriend.
            </p>

           

            <p class="yellow">
                Achievement Unlocked: Still Taken
            </p>

            <button id="minedate-continue">
                Continue ❤️
            </button>
        `;

        screen.querySelector("#minedate-continue").onclick = () => {

            mineDateCompleted = true;

            screen.remove();

            onContinue();

            toast("Still Taken", "heart");

            if (typeof chatMessage === "function") {

                chatMessage(
                    "<Oscar> Sorry villagers, she's taken."
                );
            }
        };
    }

    renderProfile();
}


// ==========================================
// TRIGGER MINEDATE AFTER GIFT 3
// ==========================================

const showBeforeMineDate = show;

show = function (number) {

    if (number === 0) {

        mineDateCompleted = false;
    }

    if (number === 8 && !mineDateCompleted) {

        mineDate(() => {

            showBeforeMineDate(number);
        });

        return;
    }

    showBeforeMineDate(number);
};

// ==========================================
// THE TIPSY VILLAGER - SHARON SECURITY
// ==========================================

let nightclubCompleted = false;

function sharonNightclub(onContinue) {

    const screen = document.createElement("div");

    screen.id = "sharon-nightclub";

    screen.innerHTML = `
        <h1 class="club-title">
            THE TIPSY VILLAGER
        </h1>

        <p>Tonight's bouncer: Sharon</p>

        <div class="club-entrance">

            <div class="sharon-security">

                ${birthdayVillagerHTML()}

                <span class="security-label">
                    SECURITY
                </span>

            </div>

        </div>

        <h2>Sharon</h2>

        <p id="sharon-dialogue">
            Not you again, Steph.
        </p>

        <h2 id="club-status"></h2>

        <button id="club-button">
            Enter Nightclub
        </button>
    `;

    document.body.appendChild(screen);

    // Remove birthday hat
    screen.querySelector(".birthday-party-hat")?.remove();

    const dialogue =
        screen.querySelector("#sharon-dialogue");

    const status =
        screen.querySelector("#club-status");

    const btn =
        screen.querySelector("#club-button");

    tone(130, 0.3, "triangle", 0.06);

    btn.onclick = () => {

        sound("hurt");

        status.textContent = "ENTRY DENIED";

        dialogue.textContent =
            "You said you were only having one drink last time.";

        btn.textContent =
            "Please, Sharon. It's my birthday.";

        btn.onclick = () => {

            sound("click");

            dialogue.textContent =
                "I don't care. Go home to your boyfriend.";

            btn.textContent =
                "But I'm Australian!";

            btn.onclick = () => {

                tone(100, 0.3, "triangle", 0.06);

                dialogue.textContent =
                    "Exactly. That's the problem.";

                btn.textContent =
                    "Go home to Oscar";

                btn.onclick = () => {

                    nightclubCompleted = true;

                    screen.remove();

                    onContinue();

                    toast("Not Tonight", "heart");

                    if (typeof chatMessage === "function") {

                        chatMessage(
                            "<Sharon> I've sent her home."
                        );

                        setTimeout(() => {

                            chatMessage(
                                "<Oscar> Thank you, Sharon."
                            );

                        }, 2000);

                        setTimeout(() => {

                            chatMessage(
                                "<Hund> Woof."
                            );

                        }, 4000);
                    }
                };
            };
        };
    };
}


// ==========================================
// TRIGGER AFTER MOB ATTACK
// ==========================================

const showBeforeNightclub = show;

show = function (number) {

    if (number === 0) {

        nightclubCompleted = false;
    }

    if (number === 9 && !nightclubCompleted) {

        sharonNightclub(() => {

            showBeforeNightclub(number);
        });

        return;
    }

    showBeforeNightclub(number);
};

// ==========================================
// BIRTHDAY FISHING
// ==========================================

let birthdayFishingCompleted = false;

function birthdayFishing(onContinue) {

    const catches = [
        {
            name: "Vape",
            icon: "💨",
            type: "vape",
            message: "Alana: Seriously? I already confiscated that.",
            chat: "<Alana> How did you get another vape?"
        },
        {
            name: "Triple Vodka Red Bull",
            icon: "🍹",
            type: "vodka",
            message: "Sharon: A TRIPLE?! Absolutely not.",
            chat: "<Sharon> This is why I didn't let her into the club."
        },
        {
            name: "Vegemite",
            icon: "🫙",
            type: "vegemite",
            message: "Oscar: Throw it back. NOW.",
            chat: "<Oscar> Even the fish don't want Vegemite."
        }
    ];

    let caught = 0;
    let fishing = false;

    const screen = document.createElement("div");

    screen.id = "birthday-fishing";

    screen.innerHTML = `
        <h1 class="yellow">Birthday Fishing</h1>

        <p>Let's see what you can catch!</p>

        <div class="fishing-scene">

            <div class="fishing-cloud cloud-one"></div>
            <div class="fishing-cloud cloud-two"></div>

            <div class="fishing-water"></div>
            <div class="fishing-land"></div>

            <div class="fishing-rod"></div>
            <div class="fishing-line"></div>
            <div class="fishing-bobber"></div>

            <div id="fishing-catch"></div>

        </div>

        <div class="fishing-inventory">

            <div class="fishing-slot">?</div>
            <div class="fishing-slot">?</div>
            <div class="fishing-slot">?</div>

        </div>

        <p id="fishing-counter">
            Items caught: 0 / 3
        </p>

        <h2 id="fishing-result"></h2>

        <p id="fishing-dialogue">
            Cast your fishing rod.
        </p>

        <button id="fishing-button">
            Cast Fishing Rod
        </button>
    `;

    document.body.appendChild(screen);

    const btn =
        screen.querySelector("#fishing-button");

    const dialogue =
        screen.querySelector("#fishing-dialogue");

    const result =
        screen.querySelector("#fishing-result");

    const counter =
        screen.querySelector("#fishing-counter");

    const catchDisplay =
        screen.querySelector("#fishing-catch");

    const bobber =
        screen.querySelector(".fishing-bobber");

    const slots =
        screen.querySelectorAll(".fishing-slot");

    function reelIn() {

        const caughtItem = catches[caught];

        sound("orb");

        bobber.classList.remove("fishing-bite");

        catchDisplay.innerHTML = `
            <div class="fishing-item ${caughtItem.type}">
                <span>${caughtItem.name}</span>
            </div>
        `;

        catchDisplay.classList.remove("fishing-pop");

        void catchDisplay.offsetWidth;

        catchDisplay.classList.add("fishing-pop");

        slots[caught].innerHTML = `
            <div class="fishing-item ${caughtItem.type}">
                <span>${caughtItem.name}</span>
            </div>
        `;

        slots[caught].title = caughtItem.name;

        slots[caught].classList.add("fishing-unlocked");

        result.textContent =
            "You caught: " + caughtItem.name;

        dialogue.textContent = caughtItem.message;

        caught++;

        counter.textContent =
            "Items caught: " + caught + " / 3";

        fishing = false;

        if (caught === catches.length) {

            sound("levelup");

            btn.textContent = "Continue";

            btn.onclick = () => {

                birthdayFishingCompleted = true;

                screen.remove();

                onContinue();

                toast("The Usual Suspects", "heart");

                if (typeof chatMessage === "function") {

                    catches.forEach((item, index) => {

                        setTimeout(() => {

                            chatMessage(item.chat);

                        }, index * 2200);
                    });

                    setTimeout(() => {

                        chatMessage("<Hund> Woof.");

                    }, 6600);
                }
            };

        } else {

            btn.textContent = "Cast Again";

            btn.onclick = castFishingRod;
        }
    }

    function castFishingRod() {

        if (fishing) return;

        fishing = true;

        sound("click");

        catchDisplay.innerHTML = "";

        result.textContent = "";

        dialogue.textContent =
            "Waiting for something to bite...";

        btn.disabled = true;

        btn.textContent = "Fishing...";

        const waitTime =
            1500 + Math.random() * 2000;

        setTimeout(() => {

            sound("orb");

            bobber.classList.add("fishing-bite");

            dialogue.textContent =
                "Something is biting!";

            btn.disabled = false;

            btn.textContent = "Reel In!";

            btn.onclick = reelIn;

        }, waitTime);
    }

    btn.onclick = castFishingRod;
}


// ==========================================
// TRIGGER BIRTHDAY FISHING
// ==========================================

const showBeforeBirthdayFishing = show;

show = function (number) {

    if (number === 0) {

        birthdayFishingCompleted = false;
    }

    if (number === 10 && !birthdayFishingCompleted) {

        birthdayFishing(() => {

            showBeforeBirthdayFishing(number);
        });

        return;
    }

    showBeforeBirthdayFishing(number);
};

// ==========================================
// CREEPER JUMPSCARE & RARE PINK SHEEP
// ==========================================

let pinkSheepFound = false;
let creeperScareCompleted = false;

let pinkSheepTimer;
let pinkSheepHideTimer;
let creeperScareTimer;


// ==========================================
// PINK SHEEP
// ==========================================

const pinkSheep = document.createElement("button");

pinkSheep.id = "rare-pink-sheep";
pinkSheep.hidden = true;

pinkSheep.setAttribute("aria-label", "Pet rare pink sheep");

pinkSheep.innerHTML = `
    <svg viewBox="0 0 180 120">

        <rect x="55" y="78" width="13" height="35" fill="#b59c83"/>
        <rect x="85" y="78" width="13" height="35" fill="#b59c83"/>
        <rect x="130" y="78" width="13" height="35" fill="#b59c83"/>
        <rect x="150" y="78" width="13" height="35" fill="#b59c83"/>

        <rect x="55" y="104" width="13" height="9" fill="#66594b"/>
        <rect x="85" y="104" width="13" height="9" fill="#66594b"/>
        <rect x="130" y="104" width="13" height="9" fill="#66594b"/>
        <rect x="150" y="104" width="13" height="9" fill="#66594b"/>

        <rect x="50" y="30" width="120" height="60" fill="#e88cb6"/>

        <rect x="60" y="35" width="25" height="20" fill="#f3a3c9"/>
        <rect x="110" y="60" width="25" height="20" fill="#d77da7"/>
        <rect x="140" y="35" width="20" height="20" fill="#f3a3c9"/>

        <rect x="10" y="10" width="65" height="70" fill="#f19bc3"/>
        <rect x="20" y="28" width="45" height="45" fill="#d8bba4"/>

        <rect x="23" y="35" width="14" height="10" fill="white"/>
        <rect x="49" y="35" width="14" height="10" fill="white"/>

        <rect x="30" y="35" width="7" height="10" fill="#222"/>
        <rect x="49" y="35" width="7" height="10" fill="#222"/>

        <rect x="33" y="58" width="20" height="9" fill="#ce8492"/>

    </svg>
`;

document.body.appendChild(pinkSheep);


// SHEEP SOUND

function pinkSheepSound() {

    tone(220, 0.18, "triangle", 0.07);

    tone(190, 0.2, "triangle", 0.06, 0.15);

    tone(150, 0.25, "triangle", 0.05, 0.3);
}


// PINK HEART PARTICLES

function pinkSheepHearts() {

    const position = pinkSheep.getBoundingClientRect();

    for (let i = 0; i < 12; i++) {

        const heart = document.createElement("div");

        heart.className = "pink-sheep-heart";

        heart.textContent = "♥";

        heart.style.left =
            position.left + Math.random() * position.width + "px";

        heart.style.top =
            position.top + Math.random() * 30 + "px";

        heart.style.animationDelay =
            Math.random() * 0.4 + "s";

        document.body.appendChild(heart);

        setTimeout(() => heart.remove(), 2000);
    }
}


// SPAWN SHEEP

function spawnPinkSheep() {

    if (pinkSheepFound) return;

    pinkSheep.hidden = false;

    pinkSheep.classList.remove("pink-sheep-walking");

    void pinkSheep.offsetWidth;

    pinkSheep.classList.add("pink-sheep-walking");

    pinkSheepSound();

    clearTimeout(pinkSheepHideTimer);

    pinkSheepHideTimer = setTimeout(() => {

        pinkSheep.hidden = true;

    }, 8000);
}


// PET SHEEP

pinkSheep.onclick = () => {

    if (pinkSheepFound) return;

    pinkSheepFound = true;

    clearTimeout(pinkSheepHideTimer);

    pinkSheepSound();

    pinkSheepHearts();

    toast("Pretty in Pink", "heart");

    if (typeof chatMessage === "function") {

        chatMessage(
            "<Oscar> Almost as rare as finding a boyfriend like me."
        );

        setTimeout(() => {

            chatMessage("<Pink Sheep> Baaaa!");

        }, 2000);

        setTimeout(() => {

            chatMessage("<Hund> Woof!");

        }, 4000);
    }

    setTimeout(() => {

        pinkSheep.hidden = true;

    }, 1200);
};


// ==========================================
// FAKE CREEPER JUMPSCARE
// ==========================================

function fakeCreeperScare() {

    if (creeperScareCompleted) return;

    creeperScareCompleted = true;

    // Creeper hissing sound
    noise(1.5, 0.12, 4500);

    const flash = document.createElement("div");

    flash.id = "fake-creeper-flash";

    document.body.appendChild(flash);

    setTimeout(() => {

        flash.remove();

        if (typeof chatMessage === "function") {

            chatMessage("<Oscar> Made you look.");

            setTimeout(() => {

                chatMessage("<Oscar> Skill issue.");

            }, 2000);
        }

    }, 1500);
}


// ==========================================
// RANDOM EVENTS DURING GAMEPLAY
// ==========================================

const showBeforeRandomMobs = show;

show = function (number) {

    clearTimeout(pinkSheepTimer);
    clearTimeout(pinkSheepHideTimer);
    clearTimeout(creeperScareTimer);

    pinkSheep.hidden = true;

    if (number === 0) {

        pinkSheepFound = false;

        creeperScareCompleted = false;
    }

    showBeforeRandomMobs(number);

    // Only schedule events on actual game pages
    if (page !== number) return;

    const activeLevels = [2, 4, 6, 8, 10];

    if (!activeLevels.includes(number)) return;


    // 20% chance of finding a pink sheep

    if (!pinkSheepFound && Math.random() < 0.20) {

        pinkSheepTimer = setTimeout(() => {

            if (page === number) {

                spawnPinkSheep();
            }

        }, 3000 + Math.random() * 3000);
    }


    // 25% chance of a fake Creeper scare

    if (!creeperScareCompleted && Math.random() < 0.25) {

        creeperScareTimer = setTimeout(() => {

            if (page === number) {

                fakeCreeperScare();
            }

        }, 5000 + Math.random() * 5000);
    }
};

// ==========================================
// LAVA RESCUE - SAVE HUND
// ==========================================

let lavaRescueCompleted = false;

function lavaRescue(onContinue) {

    let placedBlocks = 0;
    let hundRescued = false;

    const screen = document.createElement("div");

    screen.id = "lava-rescue";

    screen.innerHTML = `
        <h1 class="lava-title">SAVE HUND!</h1>

        <p id="lava-dialogue">
            Oh no! Hund is trapped in lava!
        </p>

        <div class="lava-rescue-scene">

            <div class="lava-background"></div>
            <div class="lava-liquid"></div>

            <div class="lava-island island-left"></div>
            <div class="lava-island island-right"></div>

            <div id="lava-hund">
                <span>Hund</span>
            </div>

            <div class="lava-bridge">

                <button class="lava-block">+</button>
                <button class="lava-block">+</button>
                <button class="lava-block">+</button>
                <button class="lava-block">+</button>
                <button class="lava-block">+</button>

            </div>

        </div>

        <p id="lava-block-counter">
            Cobblestone remaining: 5
        </p>

        <div class="lava-inventory">

            <div class="lava-inventory-block"></div>

            <span id="lava-inventory-count">5</span>

        </div>

        <p id="lava-instructions">
            Build a bridge from left to right.
        </p>

        <button id="lava-continue" hidden>
            Continue ❤️
        </button>
    `;

    document.body.appendChild(screen);

    const wolf = screen.querySelector("#lava-hund");

    const wolfImage = createHundImage(true);

    wolf.appendChild(wolfImage);

    const blocks =
        screen.querySelectorAll(".lava-block");

    const dialogue =
        screen.querySelector("#lava-dialogue");

    const counter =
        screen.querySelector("#lava-block-counter");

    const inventoryCount =
        screen.querySelector("#lava-inventory-count");

    const instructions =
        screen.querySelector("#lava-instructions");

    const continueButton =
        screen.querySelector("#lava-continue");

    // Hund whimpering

    function hundWhimper() {

        tone(420, 0.25, "triangle", 0.04);

        tone(320, 0.3, "triangle", 0.03, 0.2);
    }

    hundWhimper();

    const whimperTimer = setInterval(() => {

        if (!hundRescued) {

            hundWhimper();
        }

    }, 3500);


    // Place cobblestone blocks

    blocks.forEach((block, index) => {

        block.onclick = () => {

            if (hundRescued) return;

            if (index < placedBlocks) return;

            if (index !== placedBlocks) {

                sound("hurt");

                instructions.textContent =
                    "You need to connect the blocks!";

                return;
            }

            sound("stone");

            block.classList.add("lava-block-placed");

            block.textContent = "";

            placedBlocks++;

            counter.textContent =
                "Cobblestone remaining: " +
                (5 - placedBlocks);

            inventoryCount.textContent =
                5 - placedBlocks;

            instructions.textContent =
                "Keep going! Hund is waiting.";

            if (placedBlocks === 5) {

                rescueHund();
            }
        };
    });


    // Rescue Hund

    function rescueHund() {

        hundRescued = true;

        clearInterval(whimperTimer);

        dialogue.textContent =
            "Come here, Hund!";

        instructions.textContent =
            "Hund is crossing the bridge...";

        wolf.classList.add("hund-crossing");

        setTimeout(() => {

            hundBark();

            hundHearts(wolf);

            sound("levelup");

            screen.querySelector("h1").textContent =
                "HUND IS SAFE!";

            screen.querySelector("h1").style.color =
                "#75ff55";

            dialogue.textContent =
                "You saved your best friend!";

            instructions.innerHTML = `
                <span class="yellow">
                    Achievement Unlocked!
                </span>

                <br>

                A True Best Friend

                <br><br>

                Oscar: I knew you'd save him.
                You love him more than me.
            `;

            continueButton.hidden = false;

        }, 2000);
    }


    // Continue adventure

    continueButton.onclick = () => {

        lavaRescueCompleted = true;

        clearInterval(whimperTimer);

        sound("click");

        screen.remove();

        onContinue();

        toast("A True Best Friend", "heart");

        if (typeof chatMessage === "function") {

            chatMessage("<Hund> Woof! ❤️");

            setTimeout(() => {

                chatMessage(
                    "<Oscar> Glad my replacement is safe."
                );

            }, 2200);

            setTimeout(() => {

                chatMessage(
                    "<Oscar> You're welcome for the cobblestone, by the way."
                );

            }, 4400);
        }
    };
}


// ==========================================
// TRIGGER AFTER PARKOUR
// ==========================================

const showBeforeLavaRescue = show;

show = function (number) {

    if (number === 0) {

        lavaRescueCompleted = false;
    }

    if (number === 7 && !lavaRescueCompleted) {

        lavaRescue(() => {

            showBeforeLavaRescue(number);
        });

        return;
    }

    showBeforeLavaRescue(number);
};

// ==========================================
// RENAME YOURSELF
// ==========================================

let renameEventCompleted = false;
let birthdayPlayerName = "StephyB29";

try {
    birthdayPlayerName =
        localStorage.getItem("birthdaycraft-player-name")
        || "StephyB29";
} catch (error) {}

function renameYourself(onContinue) {

    const screen = document.createElement("div");

    screen.id = "rename-event";

    screen.innerHTML = `
        <h1>Repair & Name</h1>

        <p>Choose your new Minecraft name.</p>

        <div class="rename-anvil">
            <div class="anvil-top"></div>
            <div class="anvil-middle"></div>
            <div class="anvil-bottom"></div>
        </div>

        <div class="rename-interface">

            <input
                id="rename-input"
                type="text"
                maxlength="24"
                autocomplete="off"
            >

            <div class="rename-slots">

                <div class="rename-slot">
                    <div class="rename-tag"></div>
                </div>

                <span>+</span>

                <div class="rename-slot">
                    <span>1 XP</span>
                </div>

                <span>→</span>

                <div class="rename-slot">
                    <div class="rename-tag enchanted-tag"></div>
                </div>

            </div>

            <p class="green">
                Enchantment Cost: 1
            </p>

            <div class="rename-suggestions">

                <button>Ris</button>
                <button>Gul</button>
                <button>Little Shit</button>
                <button>Lille Lort</button>
                <button>Old Mate</button>
                <button>StephyB29</button>

            </div>

        </div>

        <p id="rename-result"></p>

        <button id="rename-confirm">
            Rename
        </button>

    `;

    document.body.appendChild(screen);

    const input =
        screen.querySelector("#rename-input");

    const confirmButton =
        screen.querySelector("#rename-confirm");

    const result =
        screen.querySelector("#rename-result");

    input.value = birthdayPlayerName;

    screen.querySelectorAll(
        ".rename-suggestions button"
    ).forEach(suggestion => {

        suggestion.onclick = () => {

            sound("click");

            input.value = suggestion.textContent;
        };
    });

    confirmButton.onclick = () => {

        const newName = input.value.trim();

        if (!newName) {

            result.textContent =
                "Please enter a name.";

            return;
        }

        const previousName = birthdayPlayerName;

        birthdayPlayerName = newName;

        try {

            localStorage.setItem(
                "birthdaycraft-player-name",
                birthdayPlayerName
            );

        } catch (error) {}

        // Metallic anvil sound

        tone(180, 0.2, "square", 0.05);
        tone(420, 0.3, "triangle", 0.04);

        input.disabled = true;

        screen.querySelectorAll(
            ".rename-suggestions button"
        ).forEach(button => {

            button.disabled = true;
        });

        result.textContent =
            previousName + " is now known as " + newName + ".";

        result.style.color = "#ffff55";

        confirmButton.textContent = "Continue";

        confirmButton.onclick = () => {

            renameEventCompleted = true;

            screen.remove();

            onContinue();

            toast("Identity Crisis", "heart");

            if (typeof chatMessage === "function") {

                chatMessage(
                    previousName + " is now known as " + newName,
                    true
                );

                setTimeout(() => {

                    chatMessage(
                        "<Oscar> You'll always be my little lort."
                    );

                }, 2000);
            }
        };
    };
}


// ==========================================
// CHERRY BLOSSOM GROVE
// ==========================================

let cherryGroveCompleted = false;

function cherryBlossomGrove(onContinue) {

    let leafCaught = false;

    const screen = document.createElement("div");

    screen.id = "cherry-grove";

    screen.innerHTML = `
        <h1 class="cherry-title">
            Cherry Blossom Grove
        </h1>

        <p id="cherry-dialogue">
            Catch one falling cherry blossom leaf.
        </p>

        <div id="cherry-landscape">

            <div class="cherry-sun"></div>

            <div class="cherry-cloud cloud-one"></div>
            <div class="cherry-cloud cloud-two"></div>

            <div class="cherry-hill hill-one"></div>
            <div class="cherry-hill hill-two"></div>

            <div class="cherry-tree tree-one">
                <div class="cherry-trunk"></div>
                <div class="cherry-crown"></div>
            </div>

            <div class="cherry-tree tree-two">
                <div class="cherry-trunk"></div>
                <div class="cherry-crown"></div>
            </div>

            <div class="cherry-tree tree-three">
                <div class="cherry-trunk"></div>
                <div class="cherry-crown"></div>
            </div>

            <div class="cherry-ground"></div>

            <div id="cherry-hund">
                <span>Hund</span>
            </div>

            <div class="cherry-bee bee-one">
                <div class="bee-wings"></div>
            </div>

            <div class="cherry-bee bee-two">
                <div class="bee-wings"></div>
            </div>

            <div id="cherry-leaves"></div>

        </div>

        <div class="cherry-counter">

            <div class="collected-leaf"></div>

            <span id="cherry-count">
                0 / 1
            </span>

        </div>

        <p id="cherry-message">
            Take your time, beautiful.
        </p>

        <button id="cherry-continue" hidden>
            Continue ❤️
        </button>
    `;

    document.body.appendChild(screen);

    const landscape =
        screen.querySelector("#cherry-landscape");

    const leaves =
        screen.querySelector("#cherry-leaves");

    const wolf =
        screen.querySelector("#cherry-hund");

    const continueButton =
        screen.querySelector("#cherry-continue");

    wolf.appendChild(createHundImage(true));

    // Peaceful ambient sounds

    function cherryAmbientSound() {

        tone(523, 0.6, "sine", 0.015);
        tone(659, 0.8, "sine", 0.012, 0.4);
        tone(784, 0.9, "sine", 0.01, 0.8);
    }

    cherryAmbientSound();

    const ambientTimer = setInterval(
        cherryAmbientSound,
        7000
    );


    // Generate falling leaves

    function spawnCherryLeaf() {

        if (leafCaught) return;

        const leaf = document.createElement("button");

        leaf.className = "falling-cherry-leaf";

        leaf.setAttribute(
            "aria-label",
            "Catch cherry blossom leaf"
        );

        leaf.style.left =
            (5 + Math.random() * 80) + "%";

        leaf.style.animationDuration =
            (5 + Math.random() * 3) + "s";

        leaf.style.setProperty(
            "--leaf-drift",
            (Math.random() * 80 - 40) + "px"
        );

        leaf.innerHTML = `
            <span class="cherry-leaf-shape"></span>
        `;

        leaves.appendChild(leaf);

        leaf.onclick = () => {

            catchCherryLeaf(leaf);
        };

        leaf.addEventListener(
            "animationend",
            () => leaf.remove(),
            { once: true }
        );
    }

    const leafTimer = setInterval(
        spawnCherryLeaf,
        850
    );

    spawnCherryLeaf();


    // Catch one leaf

    function catchCherryLeaf(leaf) {

        if (leafCaught) return;

        leafCaught = true;

        clearInterval(leafTimer);

        clearInterval(ambientTimer);

        leaf.remove();

        leaves.replaceChildren();

        sound("orb");

        screen.querySelector(
            "#cherry-count"
        ).textContent = "1 / 1";

        screen.querySelector(
            ".collected-leaf"
        ).classList.add("leaf-collected");

        screen.querySelector(
            "#cherry-dialogue"
        ).textContent = "Achievement Unlocked!";

        screen.querySelector(
            "#cherry-message"
        ).innerHTML = `
            <span class="cherry-achievement">
                A Little Piece of Spring
            </span>

            <br><br>

            One leaf for you, beautiful. ❤️
        `;

        hundBark();

        hundHearts(wolf);

        // Pink particles

        for (let i = 0; i < 25; i++) {

            const particle =
                document.createElement("div");

            particle.className =
                "cherry-celebration";

            particle.style.left =
                Math.random() * 100 + "%";

            particle.style.top =
                Math.random() * 100 + "%";

            particle.style.animationDelay =
                Math.random() * 0.8 + "s";

            landscape.appendChild(particle);

            setTimeout(
                () => particle.remove(),
                3000
            );
        }

        continueButton.hidden = false;
    }


    // Continue adventure

    continueButton.onclick = () => {

        cherryGroveCompleted = true;

        clearInterval(leafTimer);
        clearInterval(ambientTimer);

        sound("click");

        screen.remove();

        onContinue();

        toast("A Little Piece of Spring", "heart");
    };
}


// ==========================================
// EVENT PLACEMENT
// ==========================================

const showBeforeCherryAndRename = show;

show = function (number) {

    if (number === 0) {

        renameEventCompleted = false;
        cherryGroveCompleted = false;
    }

    // Rename after Diamond Hunt

    if (number === 3 && !renameEventCompleted) {

        renameYourself(() => {

            showBeforeCherryAndRename(number);
        });

        return;
    }

    // Cherry Blossom Grove before level 10

    if (number === 10 && !cherryGroveCompleted) {

        cherryBlossomGrove(() => {

            showBeforeCherryAndRename(number);
        });

        return;
    }

    showBeforeCherryAndRename(number);
};

// ==========================================
// ADVANCEMENT COLLECTION
// ==========================================

const ADVANCEMENT_SAVE_KEY =
    "birthdaycraft-advancements";

const birthdayAdvancements = [

    {
        name: "Skill Issue",
        description: "Die to a Creeper.",
        icon: "creeper"
    },
    {
        name: "Best Friends Forever",
        description: "Tame Hund.",
        icon: "bone"
    },
    {
        name: "Diamonds!",
        description: "Complete Diamond Hunt.",
        icon: "diamond"
    },
    {
        name: "Identity Crisis",
        description: "Choose a new name.",
        icon: "tag"
    },
    {
        name: "First Birthday Gift",
        description: "Unlock your first gift.",
        icon: "chest"
    },
    {
        name: "Vape Confiscated",
        description: "Get caught by Alana.",
        icon: "vape"
    },
    {
        name: "Time to Strike!",
        description: "Craft a diamond sword.",
        icon: "sword"
    },
    {
        name: "International Incident",
        description: "Give Oscar Vegemite.",
        icon: "vegemite"
    },
    {
        name: "A True Best Friend",
        description: "Rescue Hund from lava.",
        icon: "bone"
    },
    {
        name: "Just One Drink",
        description: "Get caught by Sharon.",
        icon: "potion"
    },
    {
        name: "Still Taken",
        description: "Match with Oscar.",
        icon: "heart"
    },
    {
        name: "Monster Hunter",
        description: "Defeat the zombies.",
        icon: "sword"
    },
    {
        name: "Not Tonight",
        description: "Get rejected by Sharon.",
        icon: "door"
    },
    {
        name: "The Usual Suspects",
        description: "Complete Birthday Fishing.",
        icon: "fish"
    },
    {
        name: "A Little Piece of Spring",
        description: "Catch a cherry blossom leaf.",
        icon: "flower"
    },
    {
        name: "Almost Danish",
        description: "Pass the Danish language test.",
        icon: "flag"
    },
    {
        name: "Free the End",
        description: "Defeat the Ender Dragon.",
        icon: "dragon"
    },
    {
        name: "Birthday Master",
        description: "Unlock all five birthday gifts.",
        icon: "chest"
    },
    {
        name: "The Final Surprise",
        description: "Discover Donna.",
        icon: "heart"
    },
    {
        name: "Pretty in Pink",
        description: "Find the rare pink sheep.",
        icon: "sheep",
        secret: true
    },
    {
        name: "Who's a Good Boy?",
        description: "Pet Hund ten times.",
        icon: "bone",
        secret: true
    },
    {
        name: "Party Villager",
        description: "Interact with the birthday villager.",
        icon: "villager",
        secret: true
    },
    {
        name: "Made You Look",
        description: "Experience the Creeper jumpscare.",
        icon: "creeper",
        secret: true
    },
    {
        name: "BirthdayCraft Completed",
        description: "Complete your birthday adventure.",
        icon: "trophy"
    }
];


// ==========================================
// SAVE AND LOAD ADVANCEMENTS
// ==========================================

let unlockedAdvancements = new Set();

try {

    const savedAdvancements = JSON.parse(
        localStorage.getItem(ADVANCEMENT_SAVE_KEY)
        || "[]"
    );

    if (Array.isArray(savedAdvancements)) {

        unlockedAdvancements = new Set(
            savedAdvancements
        );
    }

} catch (error) {}

function saveAdvancements() {

    try {

        localStorage.setItem(
            ADVANCEMENT_SAVE_KEY,
            JSON.stringify([...unlockedAdvancements])
        );

    } catch (error) {}
}

function unlockAdvancement(name) {

    const advancement = birthdayAdvancements.find(
        achievement =>
            achievement.name.toLowerCase() ===
            String(name).trim().toLowerCase()
    );

    if (!advancement) return;

    if (unlockedAdvancements.has(advancement.name)) {
        return;
    }

    unlockedAdvancements.add(advancement.name);

    saveAdvancements();

    updateAdvancementCounter();
}

function resetAdvancements() {

    unlockedAdvancements.clear();

    saveAdvancements();

    updateAdvancementCounter();
}


// ==========================================
// ORIGINAL PIXEL ART ICONS
// ==========================================

const advancementPixelArt = {

    diamond: `
        <path d="M4 3H12L15 7L8 15L1 7Z"
              fill="#43d9df"/>
        <path d="M4 3H12L10 6H5Z"
              fill="#baffff"/>
        <path d="M1 7H15L8 15Z"
              fill="#26a7b5"/>
    `,

    heart: `
        <path d="M1 3H6V5H10V3H15V9H13V11H11V13H9V15H7V13H5V11H3V9H1Z"
              fill="#ed4545"/>
        <rect x="3" y="4" width="3" height="3"
              fill="#ffb0b0"/>
    `,

    creeper: `
        <rect x="1" y="1" width="14" height="14"
              fill="#63b742"/>
        <rect x="2" y="3" width="4" height="4"
              fill="#173619"/>
        <rect x="10" y="3" width="4" height="4"
              fill="#173619"/>
        <path d="M6 7H10V9H12V14H9V11H7V14H4V9H6Z"
              fill="#173619"/>
    `,

    bone: `
        <path d="M1 2H5V4H7V6L11 10H13V9H15V14H11V12H9L5 8H3V7H1Z"
              fill="#ded9c8"/>
        <path d="M5 6L11 12"
              stroke="#aaa797" stroke-width="2"/>
    `,

    sword: `
        <path d="M12 1H15V4L7 12L4 9Z"
              fill="#42d4d9"/>
        <path d="M13 2L5 10"
              stroke="#b9ffff" stroke-width="2"/>
        <path d="M3 7L9 13"
              stroke="#258e94" stroke-width="3"/>
        <path d="M5 11L1 15"
              stroke="#96653d" stroke-width="3"/>
    `,

    chest: `
        <rect x="1" y="3" width="14" height="12"
              fill="#a66b28"/>
        <rect x="1" y="3" width="14" height="5"
              fill="#d99a43"/>
        <rect x="1" y="8" width="14" height="2"
              fill="#51341c"/>
        <rect x="6" y="7" width="4" height="5"
              fill="#d6d6d6"/>
    `,

    tag: `
        <path d="M1 3H9L15 8L9 14H1Z"
              fill="#d6b887"/>
        <rect x="3" y="6" width="3" height="3"
              fill="#62503b"/>
    `,

    vape: `
        <rect x="5" y="1" width="6" height="4"
              fill="#222"/>
        <rect x="4" y="5" width="8" height="10"
              fill="#999"/>
        <rect x="6" y="6" width="2" height="7"
              fill="#ddd"/>
    `,

    vegemite: `
        <rect x="3" y="1" width="10" height="3"
              fill="#df2929"/>
        <rect x="2" y="4" width="12" height="11"
              fill="#42271c"/>
        <rect x="2" y="6" width="12" height="6"
              fill="#f4d63c"/>
        <rect x="4" y="8" width="8" height="2"
              fill="#d83131"/>
    `,

    potion: `
        <rect x="6" y="1" width="4" height="3"
              fill="#b48b59"/>
        <path d="M5 4H11V7L14 10V15H2V10L5 7Z"
              fill="#b8d8e5"/>
        <rect x="3" y="10" width="10" height="4"
              fill="#ad47ce"/>
        <rect x="4" y="9" width="2" height="3"
              fill="#fff"/>
    `,

    door: `
        <rect x="3" y="1" width="10" height="15"
              fill="#946339"/>
        <rect x="5" y="3" width="6" height="5"
              fill="#c79b63"/>
        <rect x="10" y="10" width="2" height="2"
              fill="#ffe078"/>
    `,

    fish: `
        <path d="M1 4L5 7L9 3H13L16 8L13 13H9L5 9L1 12Z"
              fill="#74a6bf"/>
        <rect x="12" y="6" width="2" height="2"
              fill="#222"/>
    `,

    flower: `
        <rect x="7" y="8" width="2" height="8"
              fill="#68a34b"/>
        <path d="M5 1H11V4H14V9H11V12H5V9H2V4H5Z"
              fill="#f3a2c8"/>
        <rect x="6" y="5" width="4" height="4"
              fill="#ffe5ee"/>
    `,

    flag: `
        <rect x="1" y="2" width="14" height="11"
              fill="#d92135"/>
        <rect x="5" y="2" width="2" height="11"
              fill="white"/>
        <rect x="1" y="6" width="14" height="2"
              fill="white"/>
    `,

    dragon: `
        <rect x="1" y="3" width="14" height="11"
              fill="#29242e"/>
        <rect x="2" y="1" width="3" height="4"
              fill="#555"/>
        <rect x="11" y="1" width="3" height="4"
              fill="#555"/>
        <rect x="3" y="6" width="4" height="2"
              fill="#e17aff"/>
        <rect x="9" y="6" width="4" height="2"
              fill="#e17aff"/>
    `,

    sheep: `
        <rect x="4" y="3" width="11" height="9"
              fill="#ed9cc4"/>
        <rect x="1" y="4" width="6" height="7"
              fill="#f3b6d2"/>
        <rect x="2" y="6" width="4" height="4"
              fill="#d6b9a1"/>
        <rect x="2" y="6" width="1" height="1"
              fill="#222"/>
        <rect x="5" y="6" width="1" height="1"
              fill="#222"/>
        <rect x="5" y="12" width="2" height="3"
              fill="#9d8270"/>
        <rect x="12" y="12" width="2" height="3"
              fill="#9d8270"/>
    `,

    villager: `
        <rect x="3" y="1" width="10" height="10"
              fill="#b78e69"/>
        <rect x="3" y="4" width="10" height="2"
              fill="#65442f"/>
        <rect x="4" y="6" width="2" height="2"
              fill="#639a42"/>
        <rect x="10" y="6" width="2" height="2"
              fill="#639a42"/>
        <rect x="7" y="6" width="3" height="5"
              fill="#966747"/>
        <rect x="2" y="11" width="12" height="5"
              fill="#79513b"/>
    `,

    trophy: `
        <path d="M4 1H12V8L9 11V13H13V15H3V13H7V11L4 8Z"
              fill="#eac44b"/>
        <path d="M4 3H1V7L4 9M12 3H15V7L12 9"
              fill="none"
              stroke="#eac44b"
              stroke-width="2"/>
        <rect x="5" y="2" width="2" height="5"
              fill="#fff2a0"/>
    `
};

function advancementIcon(icon) {

    return `
        <svg
            viewBox="0 0 16 16"
            shape-rendering="crispEdges"
            aria-hidden="true"
        >
            ${advancementPixelArt[icon]
    || advancementPixelArt.trophy}
        </svg>
    `;
}


// ==========================================
// TROPHY BUTTON
// ==========================================

const advancementToggle =
    document.createElement("button");

advancementToggle.id = "advancement-toggle";

advancementToggle.setAttribute(
    "aria-label",
    "Open advancements"
);

advancementToggle.innerHTML = `
    ${advancementIcon("trophy")}
    <span id="advancement-small-counter">0</span>
`;

document.body.appendChild(advancementToggle);

advancementToggle.onclick = () => {

    sound("click");

    openAdvancementCollection();
};

function updateAdvancementCounter() {

    const counter = document.querySelector(
        "#advancement-small-counter"
    );

    if (counter) {

        counter.textContent =
            birthdayAdvancements.filter(
                achievement =>
                    unlockedAdvancements.has(
                        achievement.name
                    )
            ).length;
    }
}

updateAdvancementCounter();


// ==========================================
// ADVANCEMENT MENU
// ==========================================

function openAdvancementCollection() {

    if (document.querySelector("#advancement-menu")) {
        return;
    }

    const total = birthdayAdvancements.length;

    const completed = birthdayAdvancements.filter(
        achievement =>
            unlockedAdvancements.has(achievement.name)
    ).length;

    const percentage = Math.round(
        completed / total * 100
    );

    const screen = document.createElement("div");

    screen.id = "advancement-menu";

    screen.setAttribute("role", "dialog");

    screen.setAttribute("aria-modal", "true");

    screen.setAttribute(
        "aria-label",
        "Advancements"
    );

    screen.innerHTML = `
        <div class="advancement-window">

            <div class="advancement-header">
                Advancements
            </div>

            <div class="advancement-progress-info">

                <span>
                    ${completed} / ${total} unlocked
                </span>

                <span>
                    ${percentage}%
                </span>

            </div>

            <div class="advancement-progress-track">

                <div
                    class="advancement-progress-fill"
                    style="width:${percentage}%"
                ></div>

            </div>

            <div id="advancement-grid"></div>

            <div id="advancement-description">

                <h2>Select an advancement</h2>

                <p>
                    Discover achievements throughout
                    your birthday adventure.
                </p>

            </div>

            <button id="advancement-close">
                Back to Game
            </button>

        </div>
    `;

    document.body.appendChild(screen);

    const achievementGrid =
        screen.querySelector("#advancement-grid");

    const description =
        screen.querySelector(
            "#advancement-description"
        );

    birthdayAdvancements.forEach(achievement => {

        const unlocked = unlockedAdvancements.has(
            achievement.name
        );

        const secret = achievement.secret && !unlocked;

        const slot = document.createElement("button");

        slot.className = unlocked
            ? "advancement-slot unlocked"
            : "advancement-slot locked";

        slot.setAttribute(
            "aria-label",
            secret
                ? "Secret advancement"
                : achievement.name
        );

        slot.innerHTML = unlocked
            ? advancementIcon(achievement.icon)
            : `<span class="advancement-question">?</span>`;

        if (unlocked) {

            const check = document.createElement("span");

            check.className = "advancement-check";

            check.textContent = "✓";

            slot.appendChild(check);
        }

        achievementGrid.appendChild(slot);

        slot.onclick = () => {

            sound("click");

            achievementGrid.querySelectorAll(
                ".advancement-slot"
            ).forEach(otherSlot => {

                otherSlot.classList.remove("selected");
            });

            slot.classList.add("selected");

            description.innerHTML = `
                <h2 class="${unlocked
                ? "advancement-gold"
                : "advancement-grey"}">

                    ${secret
                ? "Secret Advancement"
                : achievement.name}

                </h2>

                <p>

                    ${secret
                ? "Discover this secret during your adventure."
                : achievement.description}

                </p>

                <p class="${unlocked
                ? "advancement-completed"
                : "advancement-grey"}">

                    ${unlocked
                ? "✓ Advancement completed"
                : "Not yet unlocked"}

                </p>
            `;
        };
    });

    function closeCollection() {

        sound("click");

        document.removeEventListener(
            "keydown",
            closeWithEscape
        );

        screen.remove();
    }

    function closeWithEscape(event) {

        if (event.key === "Escape") {

            closeCollection();
        }
    }

    document.addEventListener(
        "keydown",
        closeWithEscape
    );

    screen.querySelector(
        "#advancement-close"
    ).onclick = closeCollection;
}


// ==========================================
// AUTOMATIC ACHIEVEMENT REGISTRATION
// ==========================================

const toastBeforeAdvancements = toast;

toast = function (text, icon) {

    unlockAdvancement(text);

    return toastBeforeAdvancements.apply(
        this,
        arguments
    );
};


// ==========================================
// REGISTER MAIN STORY PROGRESS
// ==========================================

const showBeforeAdvancementCollection = show;

show = function (number) {

    showBeforeAdvancementCollection(number);

    // Register only when the actual page is reached

    if (page !== number) return;

    const storyAdvancements = {

        3: "Diamonds!",

        4: "First Birthday Gift",

        5: "Time to Strike!",

        9: "Monster Hunter",

        11: "Free the End"
    };

    if (storyAdvancements[number]) {

        unlockAdvancement(
            storyAdvancements[number]
        );
    }

    if (unlockedGifts >= 5) {

        unlockAdvancement("Birthday Master");
    }

    if (number === 12) {

        unlockAdvancement("The Final Surprise");

        unlockAdvancement("BirthdayCraft Completed");
    }
};


// ==========================================
// SECRET ADVANCEMENTS
// ==========================================

if (typeof fakeCreeperScare === "function") {

    const scareBeforeAdvancements =
        fakeCreeperScare;

    fakeCreeperScare = function () {

        scareBeforeAdvancements();

        unlockAdvancement("Made You Look");
    };
}

if (typeof birthdayVillager !== "undefined") {

    birthdayVillager.addEventListener(
        "click",
        () => {

            unlockAdvancement("Party Villager");
        }
    );
}


// ==========================================
// MAIN MENU BUTTON
// ==========================================

function addAdvancementMenuButton() {

    if (page !== 0) return;

    if (app.querySelector("#main-advancement-button")) {
        return;
    }

    const optionsButton = Array.from(
        app.querySelectorAll("button")
    ).find(button => {

        return button.textContent.trim() === "Options";
    });

    if (!optionsButton) return;

    const menuButton = document.createElement("button");

    menuButton.id = "main-advancement-button";

    menuButton.textContent = "Advancements";

    menuButton.onclick = () => {

        sound("click");

        openAdvancementCollection();
    };

    optionsButton.after(menuButton);
}

const advancementMenuObserver =
    new MutationObserver(() => {

        addAdvancementMenuButton();

        advancementToggle.hidden = page === 0;

        if (unlockedGifts >= 5) {

            unlockAdvancement("Birthday Master");
        }
    });

advancementMenuObserver.observe(app, {

    childList: true,

    subtree: true
});

addAdvancementMenuButton();

advancementToggle.hidden = page === 0;


// ==========================================
// RESET ONLY WHEN STARTING A NEW GAME
// ==========================================

document.addEventListener("click", event => {

    const clickedButton =
        event.target.closest("button");

    if (!clickedButton) return;

    if (clickedButton.textContent.trim() === "Start Game") {

        resetAdvancements();
    }

}, true);

// ==========================================
// HUND'S NAME TAG
// ==========================================

let hundNameTagCompleted = false;

let customHundName = "Hund";
let customHundCollar = "#c52b32";

const hundCollarColors = [
    "#c52b32",
    "#ff91c4",
    "#418bd8",
    "#e9d64a",
    "#6aa849",
    "#a06cce",
    "#eeeeee",
    "#222222"
];

try {

    customHundName =
        localStorage.getItem("birthdaycraft-hund-name")
        || "Hund";

    const savedCollar =
        localStorage.getItem("birthdaycraft-hund-collar");

    if (hundCollarColors.includes(savedCollar)) {

        customHundCollar = savedCollar;
    }

} catch (error) {}


// ==========================================
// CUSTOM WOLF MODEL
// ==========================================

function createCustomHundImage() {

    const image = document.createElement("img");

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg"
             viewBox="0 0 160 110"
             shape-rendering="crispEdges">

            <rect x="65" y="45" width="65" height="35"
                  fill="#bcbcbc"/>

            <rect x="65" y="45" width="65" height="8"
                  fill="#dedede"/>

            <rect x="70" y="78" width="10" height="24"
                  fill="#999"/>

            <rect x="90" y="78" width="10" height="24"
                  fill="#aaa"/>

            <rect x="112" y="78" width="10" height="24"
                  fill="#999"/>

            <rect x="125" y="78" width="10" height="24"
                  fill="#aaa"/>

            <rect x="125" y="30" width="30" height="10"
                  fill="#ccc"
                  transform="rotate(-35 125 30)"/>

            <rect x="15" y="25" width="55" height="55"
                  fill="#dedede"/>

            <rect x="15" y="10" width="15" height="20"
                  fill="#aaa"/>

            <rect x="55" y="10" width="15" height="20"
                  fill="#aaa"/>

            <rect x="19" y="15" width="7" height="12"
                  fill="#888"/>

            <rect x="59" y="15" width="7" height="12"
                  fill="#888"/>

            <rect x="23" y="40" width="10" height="8"
                  fill="#222"/>

            <rect x="52" y="40" width="10" height="8"
                  fill="#222"/>

            <rect x="25" y="55" width="35" height="20"
                  fill="#aaa"/>

            <rect x="36" y="55" width="13" height="8"
                  fill="#333"/>

            <rect x="65" y="50" width="9" height="31"
                  fill="${customHundCollar}"/>

            <rect x="65" y="69" width="9" height="7"
                  fill="#eac85c"/>

        </svg>
    `;

    image.src =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(svg);

    image.alt = customHundName;

    image.style.imageRendering = "pixelated";

    return image;
}


// ==========================================
// UPDATE EXISTING HUND COMPANION
// ==========================================

function updateCustomHund() {

    if (typeof hundCompanion === "undefined") return;

    const nameLabel =
        hundCompanion.querySelector(".hund-name");

    if (nameLabel) {

        nameLabel.textContent = customHundName;
    }

    const oldImage =
        hundCompanion.querySelector("img");

    if (oldImage) {

        const newImage = createCustomHundImage();

        oldImage.src = newImage.src;
        oldImage.alt = customHundName;
    }

    hundCompanion.setAttribute(
        "aria-label",
        "Pet " + customHundName
    );
}

updateCustomHund();


// ==========================================
// UPDATE FUTURE CHAT MESSAGES
// ==========================================

const chatBeforeHundRename = chatMessage;

chatMessage = function (text, system = false) {

    const updatedText = String(text).replace(
        /\bHund\b/g,
        () => customHundName
    );

    return chatBeforeHundRename(
        updatedText,
        system
    );
};


// ==========================================
// NAME TAG EVENT
// ==========================================

function hundNameTagEvent(onContinue) {

    const screen = document.createElement("div");

    screen.id = "hund-name-tag-event";

    screen.innerHTML = `
        <h1 class="yellow">NAME YOUR WOLF</h1>

        <p>Your best friend deserves a name.</p>

        <div class="custom-hund-preview">

            <span id="custom-hund-name"></span>

            <div id="custom-hund-model"></div>

        </div>

        <div class="hund-name-interface">

            <label for="hund-name-input">
                Name Tag
            </label>

            <input
                id="hund-name-input"
                type="text"
                maxlength="24"
                autocomplete="off"
                placeholder="Enter a name"
            >

            <p>Choose collar colour</p>

            <div id="hund-collar-colors"></div>

            <p class="hund-enchantment-cost">
                Enchantment Cost: 1
            </p>

        </div>

        <p id="hund-name-result"></p>

        <button id="hund-name-confirm">
            Apply Name Tag
        </button>
    `;

    document.body.appendChild(screen);

    const input =
        screen.querySelector("#hund-name-input");

    const previewName =
        screen.querySelector("#custom-hund-name");

    const previewModel =
        screen.querySelector("#custom-hund-model");

    const colorContainer =
        screen.querySelector("#hund-collar-colors");

    const result =
        screen.querySelector("#hund-name-result");

    const confirmButton =
        screen.querySelector("#hund-name-confirm");

    input.value = customHundName;

    function updatePreview() {

        previewName.textContent =
            input.value.trim() || "Hund";

        previewModel.replaceChildren(
            createCustomHundImage()
        );
    }

    input.addEventListener(
        "input",
        updatePreview
    );

    hundCollarColors.forEach(color => {

        const colorButton =
            document.createElement("button");

        colorButton.className =
            "hund-collar-option";

        colorButton.style.background = color;

        colorButton.setAttribute(
            "aria-label",
            "Collar colour " + color
        );

        if (color === customHundCollar) {

            colorButton.classList.add("selected");
        }

        colorButton.onclick = () => {

            sound("click");

            customHundCollar = color;

            colorContainer.querySelectorAll(
                "button"
            ).forEach(button => {

                button.classList.remove("selected");
            });

            colorButton.classList.add("selected");

            updatePreview();
        };

        colorContainer.appendChild(colorButton);
    });

    updatePreview();

    confirmButton.onclick = () => {

        const newName = input.value.trim();

        if (!newName) {

            result.textContent =
                "Please choose a name.";

            return;
        }

        customHundName = newName;

        try {

            localStorage.setItem(
                "birthdaycraft-hund-name",
                customHundName
            );

            localStorage.setItem(
                "birthdaycraft-hund-collar",
                customHundCollar
            );

        } catch (error) {}

        updateCustomHund();
        updatePreview();

        input.disabled = true;

        colorContainer.querySelectorAll(
            "button"
        ).forEach(button => {

            button.disabled = true;
        });

        hundBark();

        hundHearts(
            screen.querySelector(
                ".custom-hund-preview"
            )
        );

        sound("levelup");

        result.replaceChildren();

        const achievementTitle =
            document.createElement("span");

        achievementTitle.className = "yellow";

        achievementTitle.textContent =
            "Achievement Unlocked: A Name for Life";

        result.appendChild(achievementTitle);

        result.appendChild(
            document.createElement("br")
        );

        result.appendChild(
            document.createTextNode(
                customHundName + ": Woof! ❤️"
            )
        );

        unlockAdvancement("A Name for Life");

        confirmButton.textContent = "Continue ❤️";

        confirmButton.onclick = () => {

            hundNameTagCompleted = true;

            sound("click");

            screen.remove();

            onContinue();

            toast("A Name for Life", "bone");

            chatMessage("<Hund> Woof! ❤️");

            setTimeout(() => {

                chatMessage(
                    "<Oscar> That's a good name."
                );

            }, 2000);
        };
    };
}


// ==========================================
// SHARON'S BREATHALYSER
// ==========================================

let sharonBreathalyserCompleted = false;

function sharonBreathalyser(onContinue) {

    let stage = 0;

    const screen = document.createElement("div");

    screen.id = "sharon-breathalyser";

    screen.innerHTML = `
        <h1 class="yellow">
            SHARON'S CHECKPOINT
        </h1>

        <div class="breathalyser-sharon">

            ${birthdayVillagerHTML()}

            <span class="breathalyser-security">
                SECURITY
            </span>

        </div>

        <h2>Sharon</h2>

        <p id="breathalyser-dialogue">
            Steph, how much have you had to drink?
        </p>

        <div class="breathalyser-device">

            <div class="breathalyser-mouthpiece"></div>

            <div class="breathalyser-brand">
                SHARON 3000
            </div>

            <div id="breathalyser-display">
                READY
            </div>

            <div class="breathalyser-led"></div>

            <div class="breathalyser-device-button"></div>

        </div>

        <div id="breathalyser-water" hidden>

            <div class="breathalyser-glass">

                <div class="breathalyser-water-liquid"></div>

            </div>

        </div>

        <p id="breathalyser-status">
            Village security inspection
        </p>

        <button id="breathalyser-action">
            Take Breathalyser Test
        </button>
    `;

    document.body.appendChild(screen);

    screen.querySelector(
        ".birthday-party-hat"
    )?.remove();

    const display =
        screen.querySelector("#breathalyser-display");

    const dialogue =
        screen.querySelector("#breathalyser-dialogue");

    const status =
        screen.querySelector("#breathalyser-status");

    const action =
        screen.querySelector("#breathalyser-action");

    const water =
        screen.querySelector("#breathalyser-water");

    const device =
        screen.querySelector(".breathalyser-device");

    action.onclick = () => {

        sound("click");

        // TAKE THE TEST

        if (stage === 0) {

            stage = 1;

            action.disabled = true;

            action.textContent = "Analysing...";

            display.textContent = "TESTING";

            display.className = "breathalyser-testing";

            dialogue.textContent =
                "This better be good, Steph.";

            tone(650, 0.15, "square", 0.03);

            tone(650, 0.15, "square", 0.03, 0.4);

            tone(650, 0.15, "square", 0.03, 0.8);

            setTimeout(() => {

                display.textContent =
                    "TRIPLE DETECTED";

                display.className =
                    "breathalyser-failed";

                dialogue.textContent =
                    "A TRIPLE vodka Red Bull?! Are you serious?";

                status.textContent =
                    "SECURITY ALERT";

                status.style.color = "#ff5555";

                screen.classList.add(
                    "breathalyser-alert"
                );

                sound("hurt");

                tone(150, 0.4, "square", 0.04);

                action.disabled = false;

                action.textContent =
                    "I only had one drink...";

            }, 2000);

            return;
        }


        // SHARON IS NOT IMPRESSED

        if (stage === 1) {

            stage = 2;

            screen.classList.remove(
                "breathalyser-alert"
            );

            dialogue.textContent =
                "One drink? I've heard that before.";

            display.textContent =
                "WATER REQUIRED";

            display.className =
                "breathalyser-warning";

            status.textContent =
                "Sharon: Drink some water.";

            status.style.color = "#ffff55";

            device.hidden = true;

            water.hidden = false;

            action.textContent = "Drink Water";

            return;
        }


        // DRINK WATER

        if (stage === 2) {

            stage = 3;

            action.disabled = true;

            screen.querySelector(
                ".breathalyser-water-liquid"
            ).classList.add(
                "breathalyser-water-drinking"
            );

            tone(180, 0.15, "sine", 0.04);

            tone(140, 0.15, "sine", 0.04, 0.2);

            tone(180, 0.15, "sine", 0.04, 0.4);

            setTimeout(() => {

                water.hidden = true;

                device.hidden = false;

                display.textContent =
                    "GO HOME";

                display.className =
                    "breathalyser-passed";

                dialogue.textContent =
                    "Fine. Go home to Oscar.";

                status.textContent =
                    "ESCORT HOME APPROVED";

                status.style.color = "#80ff55";

                action.disabled = false;

                action.textContent = "Continue";

                sound("levelup");

                unlockAdvancement(
                    "Sharon's Worst Nightmare"
                );

            }, 1600);

            return;
        }


        // CONTINUE ADVENTURE

        if (stage === 3) {

            sharonBreathalyserCompleted = true;

            screen.remove();

            onContinue();

            toast(
                "Sharon's Worst Nightmare",
                "potion"
            );

            chatMessage(
                "<Sharon> She said she only had one drink."
            );

            setTimeout(() => {

                chatMessage(
                    "<Alana> At least I've taken her vape."
                );

            }, 2200);

            setTimeout(() => {

                chatMessage(
                    "<Oscar> Sounds about right."
                );

            }, 4400);

            setTimeout(() => {

                chatMessage("<Hund> Woof!");

            }, 6600);
        }
    };
}


// ==========================================
// ADD TWO NEW ADVANCEMENTS
// ==========================================

birthdayAdvancements.push(

    {
        name: "A Name for Life",
        description: "Give your wolf a name.",
        icon: "tag"
    },

    {
        name: "Sharon's Worst Nightmare",
        description: "Complete Sharon's breathalyser test.",
        icon: "potion"
    }
);

updateAdvancementCounter();


// ==========================================
// INSERT EVENTS INTO THE ADVENTURE
// ==========================================

// After Lava Rescue

const lavaRescueBeforeNameTag = lavaRescue;

lavaRescue = function (onContinue) {

    lavaRescueBeforeNameTag(() => {

        if (hundNameTagCompleted) {

            onContinue();

            return;
        }

        hundNameTagEvent(onContinue);
    });
};


// After Birthday Fishing

const fishingBeforeBreathalyser = birthdayFishing;

birthdayFishing = function (onContinue) {

    fishingBeforeBreathalyser(() => {

        if (sharonBreathalyserCompleted) {

            onContinue();

            return;
        }

        sharonBreathalyser(onContinue);
    });
};


// ==========================================
// RESET WHEN STARTING A NEW GAME
// ==========================================

document.addEventListener("click", event => {

    const clickedButton =
        event.target.closest("button");

    if (!clickedButton) return;

    if (
        clickedButton.textContent.trim()
        !== "Start Game"
    ) return;

    hundNameTagCompleted = false;

    sharonBreathalyserCompleted = false;

    customHundName = "Hund";

    customHundCollar = "#c52b32";

    try {

        localStorage.removeItem(
            "birthdaycraft-hund-name"
        );

        localStorage.removeItem(
            "birthdaycraft-hund-collar"
        );

    } catch (error) {}

    updateCustomHund();

}, true);
// ==========================================
// FINAL CLAPPING CAT MEME
// ==========================================

function addClappingCat() {

    if (page !== 12) return;

    if (app.querySelector("#clapping-cat")) return;

    const backButton = Array.from(
        app.querySelectorAll("button")
    ).find(button =>
        button.textContent.trim() === "Back to Main Menu"
    );

    if (!backButton) return;

    const container = document.createElement("div");

    container.id = "clapping-cat";

    container.innerHTML = `
        <img
            src="clapping-cat.gif"
            alt="Clapping Cat"
        >
    `;

    backButton.before(container);
}

const clappingCatObserver = new MutationObserver(
    addClappingCat
);

clappingCatObserver.observe(app, {
    childList: true,
    subtree: true
});

addClappingCat();

// ==========================================
// BIRTHDAYCRAFT MUSIC DISC COLLECTION
// ==========================================

const musicDiscs = [
    {
        id: 1,
        name: "Spread That Puss",
        file: "audio/spread-that-puss.mp3",
        color: "#df74ad",
        level: 2
    },
    {
        id: 2,
        name: "Eat My Ass",
        file: "audio/eat-my-ass.mp3",
        color: "#83bb48",
        level: 4
    },
    {
        id: 3,
        name: "No. 1 Pussy in the World",
        file: "audio/no-1-pussy.mp3",
        color: "#d8bc45",
        level: 10
    },
    {
        id: 4,
        name: "Hey Jude",
        file: "audio/hey-jude.mp3",
        color: "#559cdb",
        level: 10
    },
    {
        id: 5,
        name: "Goodbye My Lover",
        file: "audio/goodbye-my-lover.mp3",
        color: "#a77bd5",
        level: 11
    }
];

const MUSIC_DISC_SAVE_KEY =
    "birthdaycraft-music-discs";

let collectedMusicDiscs = new Set();

try {
    const savedDiscs = JSON.parse(
        localStorage.getItem(MUSIC_DISC_SAVE_KEY)
        || "[]"
    );

    if (Array.isArray(savedDiscs)) {
        collectedMusicDiscs = new Set(savedDiscs);
    }
} catch (error) {}

let currentMusicDisc = null;

const birthdayMusicPlayer = new Audio();

birthdayMusicPlayer.preload = "none";
birthdayMusicPlayer.volume = 0.65;


// ==========================================
// PIXEL ART MUSIC DISC
// ==========================================

function musicDiscIcon(color) {
    return `
        <svg viewBox="0 0 48 48"
             shape-rendering="crispEdges">

            <path
                d="M12 2H36V6H42V12H46V36H42V42H36V46H12V42H6V36H2V12H6V6H12Z"
                fill="#111"
            />

            <circle cx="24" cy="24" r="18"
                    fill="none"
                    stroke="#444"
                    stroke-width="2"/>

            <circle cx="24" cy="24" r="14"
                    fill="none"
                    stroke="#333"
                    stroke-width="2"/>

            <rect x="16" y="16"
                  width="16" height="16"
                  fill="${color}"/>

            <rect x="20" y="20"
                  width="8" height="8"
                  fill="#111"/>

            <path d="M9 12H12V9H20"
                  stroke="#777"
                  fill="none"
                  stroke-width="2"/>

        </svg>
    `;
}


// ==========================================
// SAVE AND COLLECT MUSIC DISCS
// ==========================================

function saveMusicDiscs() {
    try {
        localStorage.setItem(
            MUSIC_DISC_SAVE_KEY,
            JSON.stringify([...collectedMusicDiscs])
        );
    } catch (error) {}
}

function collectMusicDisc(id) {

    const disc = musicDiscs.find(
        item => item.id === id
    );

    if (!disc) return;

    if (collectedMusicDiscs.has(id)) return;

    collectedMusicDiscs.add(id);

    saveMusicDiscs();

    sound("levelup");

    toast(
        "Music Disc Discovered!",
        "diamond"
    );

    if (typeof chatMessage === "function") {

        chatMessage(
            "Music Disc Found: " + disc.name,
            true
        );
    }

    updateJukeboxCounter();

    if (collectedMusicDiscs.size === 5) {

        setTimeout(() => {

            toast("Certified DJ", "diamond");

            if (
                typeof unlockAdvancement === "function"
            ) {
                unlockAdvancement("Certified DJ");
            }

        }, 1500);
    }
}


// ==========================================
// HIDDEN MUSIC DISCS
// ==========================================

function spawnHiddenMusicDiscs() {

    document.querySelectorAll(
        ".hidden-music-disc"
    ).forEach(element => element.remove());

    const availableDiscs = musicDiscs.filter(
        disc =>
            disc.level === page &&
            !collectedMusicDiscs.has(disc.id)
    );

    availableDiscs.forEach((disc, index) => {

        const hiddenDisc =
            document.createElement("button");

        hiddenDisc.className =
            "hidden-music-disc";

        hiddenDisc.dataset.discId = disc.id;

        hiddenDisc.setAttribute(
            "aria-label",
            "Collect hidden music disc"
        );

        hiddenDisc.innerHTML =
            musicDiscIcon(disc.color);

        const positions = {
            1: { left: "5%", top: "38%" },
            2: { right: "5%", top: "30%" },
            3: { left: "4%", top: "57%" },
            4: { right: "4%", top: "40%" },
            5: { right: "6%", top: "60%" }
        };

        Object.assign(
            hiddenDisc.style,
            positions[disc.id]
        );

        hiddenDisc.style.animationDelay =
            index * 0.3 + "s";

        hiddenDisc.onclick = () => {

            collectMusicDisc(disc.id);

            hiddenDisc.remove();
        };

        document.body.appendChild(hiddenDisc);
    });
}


// ==========================================
// JUKEBOX BUTTON
// ==========================================

const birthdayJukeboxToggle =
    document.createElement("button");

birthdayJukeboxToggle.id =
    "birthday-jukebox-toggle";

birthdayJukeboxToggle.setAttribute(
    "aria-label",
    "Open music collection"
);

birthdayJukeboxToggle.innerHTML = `
    ${musicDiscIcon("#eac34b")}

    <span id="jukebox-counter">0/5</span>
`;

document.body.appendChild(
    birthdayJukeboxToggle
);

birthdayJukeboxToggle.onclick = () => {

    sound("click");

    openBirthdayJukebox();
};

function updateJukeboxCounter() {

    const counter =
        document.querySelector("#jukebox-counter");

    if (counter) {

        counter.textContent =
            collectedMusicDiscs.size + "/5";
    }
}

updateJukeboxCounter();


// ==========================================
// JUKEBOX GRAPHICS
// ==========================================

function birthdayJukeboxGraphic(color) {

    return `
        <svg viewBox="0 0 320 205"
             shape-rendering="crispEdges">

            <ellipse cx="160" cy="188"
                     rx="95" ry="12"
                     fill="#17120e"/>

            <path d="M70 66L160 24L250 66L160 108Z"
                  fill="#b58a60"
                  stroke="#382217"
                  stroke-width="3"/>

            <path d="M70 66L160 108V185L70 143Z"
                  fill="#805335"
                  stroke="#382217"
                  stroke-width="3"/>

            <path d="M160 108L250 66V143L160 185Z"
                  fill="#9b6943"
                  stroke="#382217"
                  stroke-width="3"/>

            <path d="M70 85L160 127L250 85
                     M70 104L160 146L250 104
                     M70 123L160 165L250 123"
                  stroke="#583820"
                  stroke-width="3"
                  fill="none"/>

            <path d="M97 94L140 114V151L97 131Z"
                  fill="#342b24"/>

            <path d="M104 103L132 116V138L104 125Z"
                  fill="#151515"/>

            <path d="M180 114L226 93V130L180 151Z"
                  fill="#493425"/>

            <ellipse cx="160" cy="65"
                     rx="57" ry="25"
                     fill="#111"
                     stroke="#444"
                     stroke-width="3"/>

            <ellipse cx="160" cy="65"
                     rx="43" ry="19"
                     fill="none"
                     stroke="#333"
                     stroke-width="2"/>

            <ellipse cx="160" cy="65"
                     rx="15" ry="7"
                     fill="${color}"/>

            <ellipse cx="160" cy="65"
                     rx="3" ry="2"
                     fill="#111"/>

        </svg>
    `;
}


// ==========================================
// MUSIC PLAYBACK
// ==========================================

function stopBirthdayMusic() {

    birthdayMusicPlayer.pause();

    birthdayMusicPlayer.currentTime = 0;

    document.body.classList.remove(
        "birthday-music-playing"
    );
}

birthdayMusicPlayer.addEventListener(
    "play",
    () => {

        document.body.classList.add(
            "birthday-music-playing"
        );
    }
);

birthdayMusicPlayer.addEventListener(
    "pause",
    () => {

        document.body.classList.remove(
            "birthday-music-playing"
        );
    }
);

birthdayMusicPlayer.addEventListener(
    "ended",
    () => {

        document.body.classList.remove(
            "birthday-music-playing"
        );
    }
);


// ==========================================
// PERSONAL JUKEBOX MENU
// ==========================================

function openBirthdayJukebox() {

    if (
        document.querySelector("#birthday-jukebox")
    ) return;

    let selectedDisc =
        musicDiscs.find(
            disc => disc.id === currentMusicDisc
        )
        ||
        musicDiscs.find(
            disc => collectedMusicDiscs.has(disc.id)
        )
        ||
        musicDiscs[0];

    const screen = document.createElement("div");

    screen.id = "birthday-jukebox";

    screen.setAttribute("role", "dialog");

    screen.setAttribute("aria-modal", "true");

    screen.innerHTML = `
        <div class="jukebox-window">

            <h1 class="yellow">
                PERSONAL JUKEBOX
            </h1>

            <p id="jukebox-collection-count"></p>

            <div class="jukebox-model">

                <div id="jukebox-graphic"></div>

                <div class="jukebox-music-notes">
                    <span>♫</span>
                    <span>♪</span>
                    <span>♫</span>
                    <span>♪</span>
                </div>

            </div>

            <div id="jukebox-disc-grid"></div>

            <div class="jukebox-song-info">

                <p id="jukebox-song-status"></p>

                <h2 id="jukebox-song-title"></h2>

                <p id="jukebox-song-description"></p>

            </div>

            <button id="jukebox-play">
                Play Disc
            </button>

            <div class="jukebox-volume">

                <label for="jukebox-volume-slider">
                    Volume
                </label>

                <input
                    id="jukebox-volume-slider"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                >

            </div>

            <button id="jukebox-stop">
                Stop Music
            </button>

            <button id="jukebox-close">
                Back to Game
            </button>

        </div>
    `;

    document.body.appendChild(screen);

    const discGrid =
        screen.querySelector("#jukebox-disc-grid");

    const playButton =
        screen.querySelector("#jukebox-play");

    const title =
        screen.querySelector("#jukebox-song-title");

    const description =
        screen.querySelector(
            "#jukebox-song-description"
        );

    const status =
        screen.querySelector("#jukebox-song-status");

    const graphic =
        screen.querySelector("#jukebox-graphic");

    const volume =
        screen.querySelector(
            "#jukebox-volume-slider"
        );

    volume.value = birthdayMusicPlayer.volume;

    volume.oninput = () => {

        birthdayMusicPlayer.volume =
            Number(volume.value);
    };

    function renderJukebox() {

        screen.querySelector(
            "#jukebox-collection-count"
        ).textContent =
            `Music Discs ${collectedMusicDiscs.size} / 5`;

        discGrid.replaceChildren();

        musicDiscs.forEach(disc => {

            const unlocked =
                collectedMusicDiscs.has(disc.id);

            const slot =
                document.createElement("button");

            slot.className =
                "jukebox-disc-slot " +
                (unlocked ? "unlocked" : "locked");

            if (selectedDisc.id === disc.id) {

                slot.classList.add("selected");
            }

            slot.innerHTML = unlocked
                ? musicDiscIcon(disc.color)
                : `<span>?</span>`;

            slot.setAttribute(
                "aria-label",
                unlocked
                    ? disc.name
                    : "Undiscovered music disc"
            );

            slot.onclick = () => {

                sound("click");

                selectedDisc = disc;

                renderJukebox();
            };

            discGrid.appendChild(slot);
        });

        const unlocked =
            collectedMusicDiscs.has(selectedDisc.id);

        const playing =
            currentMusicDisc === selectedDisc.id &&
            !birthdayMusicPlayer.paused;

        graphic.innerHTML =
            birthdayJukeboxGraphic(
                unlocked
                    ? selectedDisc.color
                    : "#555555"
            );

        status.textContent = playing
            ? "NOW PLAYING"
            : "SELECTED MUSIC DISC";

        title.textContent = unlocked
            ? selectedDisc.name
            : "Unknown Music Disc";

        title.style.color = unlocked
            ? selectedDisc.color
            : "#888";

        description.textContent = unlocked
            ? "Discovered during your birthday adventure."
            : "Find this disc somewhere in the world.";

        playButton.disabled = !unlocked;

        playButton.textContent = playing
            ? "Pause Disc"
            : "Play Disc";
    }

    playButton.onclick = async () => {

        if (
            !collectedMusicDiscs.has(selectedDisc.id)
        ) return;

        if (
            currentMusicDisc === selectedDisc.id &&
            !birthdayMusicPlayer.paused
        ) {

            birthdayMusicPlayer.pause();

            renderJukebox();

            return;
        }

        if (
            currentMusicDisc !== selectedDisc.id
        ) {

            birthdayMusicPlayer.pause();

            currentMusicDisc = selectedDisc.id;

            birthdayMusicPlayer.src =
                selectedDisc.file;
        }

        try {

            await birthdayMusicPlayer.play();

            renderJukebox();

        } catch (error) {

            description.textContent =
                "Music file unavailable. Check the audio folder.";

            console.error(error);
        }
    };

    screen.querySelector(
        "#jukebox-stop"
    ).onclick = () => {

        stopBirthdayMusic();

        renderJukebox();
    };

    function closeJukebox() {

        birthdayMusicPlayer.removeEventListener(
            "ended",
            renderJukebox
        );

        document.removeEventListener(
            "keydown",
            closeJukeboxWithEscape
        );

        screen.remove();
    }

    function closeJukeboxWithEscape(event) {

        if (event.key === "Escape") {

            closeJukebox();
        }
    }

    document.addEventListener(
        "keydown",
        closeJukeboxWithEscape
    );

    birthdayMusicPlayer.addEventListener(
        "ended",
        renderJukebox
    );

    screen.querySelector(
        "#jukebox-close"
    ).onclick = closeJukebox;

    renderJukebox();
}


// ==========================================
// MAIN MENU JUKEBOX BUTTON
// ==========================================

function addJukeboxMenuButton() {

    if (page !== 0) return;

    if (
        app.querySelector("#main-jukebox-button")
    ) return;

    const optionsButton = Array.from(
        app.querySelectorAll("button")
    ).find(button =>
        button.textContent.trim() === "Options"
    );

    if (!optionsButton) return;

    const jukeboxButton =
        document.createElement("button");

    jukeboxButton.id =
        "main-jukebox-button";

    jukeboxButton.textContent =
        "Music Collection";

    jukeboxButton.onclick = () => {

        sound("click");

        openBirthdayJukebox();
    };

    optionsButton.after(jukeboxButton);
}


// ==========================================
// INTEGRATE WITH EXISTING LEVELS
// ==========================================

let lastMusicDiscPage = -1;

const musicDiscObserver =
    new MutationObserver(() => {

        addJukeboxMenuButton();

        birthdayJukeboxToggle.hidden =
            page === 0;

        if (lastMusicDiscPage !== page) {

            lastMusicDiscPage = page;

            spawnHiddenMusicDiscs();
        }
    });

musicDiscObserver.observe(app, {

    childList: true,

    subtree: true
});

addJukeboxMenuButton();

birthdayJukeboxToggle.hidden = page === 0;

spawnHiddenMusicDiscs();


// ==========================================
// CERTIFIED DJ ACHIEVEMENT
// ==========================================

if (
    typeof birthdayAdvancements !== "undefined"
) {

    if (
        !birthdayAdvancements.some(
            achievement =>
                achievement.name === "Certified DJ"
        )
    ) {

        birthdayAdvancements.push({
            name: "Certified DJ",
            description: "Find all five music discs.",
            icon: "trophy",
            secret: true
        });
    }
}


// ==========================================
// RESET WHEN STARTING A NEW GAME
// ==========================================

document.addEventListener("click", event => {

    const clickedButton =
        event.target.closest("button");

    if (!clickedButton) return;

    if (
        clickedButton.textContent.trim()
        !== "Start Game"
    ) return;

    stopBirthdayMusic();

    currentMusicDisc = null;

    collectedMusicDiscs.clear();

    saveMusicDiscs();

    updateJukeboxCounter();

    lastMusicDiscPage = -1;

    document.querySelectorAll(
        ".hidden-music-disc"
    ).forEach(element => element.remove());

}, true);

// ==========================================
// MUSIC DISC TUTORIAL & DISCOVERY
// ==========================================

function showMusicDiscDiscovery(disc) {

    const screen = document.createElement("div");

    screen.id = "music-disc-discovery";

    screen.innerHTML = `
        <div class="music-discovery-window">

            <h2 class="yellow">
                Music Disc Discovered!
            </h2>

            <div class="discovered-disc">
                ${musicDiscIcon(disc.color)}
            </div>

            <h2 style="color:${disc.color}">
                ${disc.name}
            </h2>

            <p class="green">
                Music Discs ${collectedMusicDiscs.size} / 5
            </p>

            <p>
                You can now play this song!
            </p>

            <p class="music-discovery-hint">
                All collected songs are saved
                in your Personal Jukebox.
            </p>

            <button id="discovery-play">
                ▶ Play Song
            </button>

            <button id="discovery-jukebox">
                Open Jukebox
            </button>

            <button id="discovery-continue">
                Continue Adventure
            </button>

        </div>
    `;

    document.body.appendChild(screen);

    const playButton =
        screen.querySelector("#discovery-play");

    playButton.onclick = async () => {

        if (
            currentMusicDisc === disc.id &&
            !birthdayMusicPlayer.paused
        ) {

            birthdayMusicPlayer.pause();

            playButton.textContent = "▶ Play Song";

            return;
        }

        if (currentMusicDisc !== disc.id) {

            birthdayMusicPlayer.pause();

            currentMusicDisc = disc.id;

            birthdayMusicPlayer.src = disc.file;
        }

        try {

            await birthdayMusicPlayer.play();

            playButton.textContent = "Ⅱ Pause Song";

        } catch (error) {

            playButton.textContent =
                "Unable to play song";

            console.error(error);
        }
    };

    function resetDiscoveryPlayButton() {

        playButton.textContent = "▶ Play Song";
    }

    birthdayMusicPlayer.addEventListener(
        "ended",
        resetDiscoveryPlayButton
    );

    function closeDiscovery() {

        birthdayMusicPlayer.removeEventListener(
            "ended",
            resetDiscoveryPlayButton
        );

        screen.remove();
    }

    screen.querySelector(
        "#discovery-jukebox"
    ).onclick = () => {

        sound("click");

        closeDiscovery();

        openBirthdayJukebox();
    };

    screen.querySelector(
        "#discovery-continue"
    ).onclick = () => {

        sound("click");

        closeDiscovery();
    };
}


// ==========================================
// SHOW DISCOVERY WHEN COLLECTING A DISC
// ==========================================

const collectBeforeDiscovery = collectMusicDisc;

collectMusicDisc = function (id) {

    if (collectedMusicDiscs.has(id)) return;

    const disc = musicDiscs.find(
        item => item.id === id
    );

    if (!disc) return;

    collectBeforeDiscovery(id);

    showMusicDiscDiscovery(disc);
};


// ==========================================
// FIRST MUSIC DISC TUTORIAL
// ==========================================

function addFirstMusicDiscTutorial() {

    if (collectedMusicDiscs.size > 0) return;

    const firstDisc = document.querySelector(
        '.hidden-music-disc[data-disc-id="1"]'
    );

    if (!firstDisc) return;

    if (
        firstDisc.querySelector(".music-disc-tutorial")
    ) return;

    const tutorial = document.createElement("span");

    tutorial.className = "music-disc-tutorial";

    tutorial.innerHTML = `
        <span class="disc-tutorial-text">
            Collect Music Disc!
        </span>

        <span class="disc-tutorial-arrow">
            ▼
        </span>
    `;

    firstDisc.appendChild(tutorial);
}

const firstDiscTutorialObserver =
    new MutationObserver(
        addFirstMusicDiscTutorial
    );

firstDiscTutorialObserver.observe(
    document.body,
    {
        childList: true,
        subtree: true
    }
);

addFirstMusicDiscTutorial();

// ==========================================
// BIRTHDAYCRAFT TROPHY ROOM
// ==========================================

const trophyItems = [

    {
        name: "Diamond",
        icon: "diamond",
        achievement: "Diamonds!",
        description: "Found during the Diamond Hunt."
    },

    {
        name: "Diamond Sword",
        icon: "sword",
        achievement: "Time to Strike!",
        description: "Crafted using diamonds and a stick."
    },

    {
        name: "Confiscated Vape",
        icon: "vape",
        achievement: "Vape Confiscated",
        description: "Confiscated by Alana. #StopVaping"
    },

    {
        name: "Vegemite",
        icon: "vegemite",
        achievement: "International Incident",
        description: "Oscar will never forgive you for this."
    },

    {
        name: "Potion of Bad Decisions",
        icon: "potion",
        achievement: "Just One Drink",
        description: "It was supposed to be just one drink."
    },

    {
        name: "Triple Vodka Red Bull",
        icon: "potion",
        achievement: "The Usual Suspects",
        description: "Caught during Birthday Fishing."
    },

    {
        name: "Fishing Rod",
        icon: "fish",
        achievement: "The Usual Suspects",
        description: "The most questionable fishing trip ever."
    },

    {
        name: "Cherry Blossom Leaf",
        icon: "flower",
        achievement: "A Little Piece of Spring",
        description: "A little piece of spring for you."
    },

    {
        name: "Wolf Name Tag",
        icon: "tag",
        achievement: "A Name for Life",
        description: "A special name for your best friend."
    },

    {
        name: "Sharon's Breathalyser",
        icon: "potion",
        achievement: "Sharon's Worst Nightmare",
        description: "TRIPLE DETECTED."
    },

    {
        name: "Danish Certificate",
        icon: "flag",
        achievement: "Almost Danish",
        description: "You are officially 1% Danish."
    },

    {
        name: "Dragon Egg",
        icon: "dragon",
        achievement: "Free the End",
        description: "A souvenir from defeating the Ender Dragon."
    },

    {
        name: "Rare Pink Sheep",
        icon: "sheep",
        achievement: "Pretty in Pink",
        description: "A very rare birthday discovery."
    },

    {
        name: "Wolf Companion",
        icon: "bone",
        achievement: "Best Friends Forever",
        description: "Your loyal companion throughout the adventure."
    },

    {
        name: "Birthday Villager",
        icon: "villager",
        achievement: "Party Villager",
        description: "A special visitor celebrating your birthday."
    }
];

const TROPHY_ROOM_SAVE_KEY =
    "birthdaycraft-trophy-room";

let trophyRoomUnlocked = false;

try {

    trophyRoomUnlocked =
        localStorage.getItem(
            TROPHY_ROOM_SAVE_KEY
        ) === "true";

} catch (error) {}


// ==========================================
// TROPHY ROOM HELPERS
// ==========================================

function trophyHasAchievement(name) {

    return unlockedAdvancements.has(name);
}

function trophyIcon(icon) {

    return advancementIcon(icon);
}

function unlockTrophyRoom() {

    trophyRoomUnlocked = true;

    try {

        localStorage.setItem(
            TROPHY_ROOM_SAVE_KEY,
            "true"
        );

    } catch (error) {}

    unlockAdvancement(
        "A Birthday to Remember"
    );
}


// ==========================================
// OPEN TROPHY ROOM
// ==========================================

function openTrophyRoom(onContinue = null) {

    if (document.querySelector("#trophy-room")) {
        return;
    }

    let currentTab = "items";

    const screen = document.createElement("div");

    screen.id = "trophy-room";

    screen.setAttribute("role", "dialog");

    screen.setAttribute("aria-modal", "true");

    screen.setAttribute(
        "aria-label",
        "BirthdayCraft Trophy Room"
    );

    screen.innerHTML = `
        <div class="trophy-room-window">

            <h1 class="trophy-room-title">
                TROPHY ROOM
            </h1>

            <p id="trophy-player-name"></p>

            <div class="trophy-room-torches">
                <div class="trophy-torch"></div>
                <div class="trophy-torch"></div>
            </div>

            <div class="trophy-room-summary">

                <div>
                    <strong id="trophy-gift-count"></strong>
                    <span>Gifts</span>
                </div>

                <div>
                    <strong id="trophy-music-count"></strong>
                    <span>Music Discs</span>
                </div>

                <div>
                    <strong id="trophy-award-count"></strong>
                    <span>Achievements</span>
                </div>

            </div>

            <div id="trophy-room-dog"></div>

            <div class="trophy-room-tabs">

                <button data-tab="items">
                    Items
                </button>

                <button data-tab="gifts">
                    Gifts
                </button>

                <button data-tab="music">
                    Music
                </button>

                <button data-tab="awards">
                    Awards
                </button>

            </div>

            <div id="trophy-room-grid"></div>

            <div id="trophy-room-description">

                <h2 class="yellow">
                    Your Birthday Adventure
                </h2>

                <p>
                    Select an item to discover its story.
                </p>

            </div>

            <button id="trophy-room-play" hidden>
                Play Song
            </button>

            <p class="trophy-room-message">
                Every item tells a story.
            </p>

            <button id="trophy-room-continue"></button>

        </div>
    `;

    document.body.appendChild(screen);

    const grid = screen.querySelector(
        "#trophy-room-grid"
    );

    const description = screen.querySelector(
        "#trophy-room-description"
    );

    const playButton = screen.querySelector(
        "#trophy-room-play"
    );

    const continueButton = screen.querySelector(
        "#trophy-room-continue"
    );

    const playerName =
        typeof birthdayPlayerName !== "undefined"
            ? birthdayPlayerName
            : "StephyB29";

    screen.querySelector(
        "#trophy-player-name"
    ).textContent =
        "The adventures of " + playerName;

    continueButton.textContent = onContinue
        ? "Unlock Final Surprise"
        : "Back to Main Menu";


    // ======================================
    // LIVE COLLECTION COUNTERS
    // ======================================

    function updateTrophyCounters() {

        screen.querySelector(
            "#trophy-gift-count"
        ).textContent =
            `${unlockedGifts}/5`;

        screen.querySelector(
            "#trophy-music-count"
        ).textContent =
            `${collectedMusicDiscs.size}/5`;

        const completedAwards =
            birthdayAdvancements.filter(
                award =>
                    unlockedAdvancements.has(
                        award.name
                    )
            ).length;

        screen.querySelector(
            "#trophy-award-count"
        ).textContent =
            `${completedAwards}/${birthdayAdvancements.length}`;
    }

    updateTrophyCounters();


    // ======================================
    // PERSONAL WOLF COMPANION
    // ======================================

    const dogArea = screen.querySelector(
        "#trophy-room-dog"
    );

    if (trophyHasAchievement(
        "Best Friends Forever"
    )) {

        const dogLabel =
            document.createElement("span");

        dogLabel.textContent =
            typeof customHundName !== "undefined"
                ? customHundName
                : "Hund";

        const dogImage =
            typeof createCustomHundImage === "function"
                ? createCustomHundImage()
                : createHundImage(true);

        dogArea.appendChild(dogLabel);

        dogArea.appendChild(dogImage);

        dogArea.onclick = () => {

            hundBark();

            hundHearts(dogArea);
        };

    } else {

        dogArea.hidden = true;
    }


    // ======================================
    // CREATE TROPHY FRAME
    // ======================================

    function createTrophyFrame(
        name,
        iconHTML,
        unlocked,
        details,
        disc = null
    ) {

        const frame =
            document.createElement("button");

        frame.className = unlocked
            ? "trophy-frame collected"
            : "trophy-frame missing";

        frame.setAttribute(
            "aria-label",
            unlocked ? name : "Undiscovered item"
        );

        frame.innerHTML = unlocked
            ? iconHTML
            : `<span class="trophy-question">?</span>`;

        if (unlocked) {

            const check =
                document.createElement("span");

            check.className = "trophy-check";

            check.textContent = "✓";

            frame.appendChild(check);
        }

        frame.onclick = () => {

            sound("click");

            grid.querySelectorAll(
                ".trophy-frame"
            ).forEach(item => {

                item.classList.remove("selected");
            });

            frame.classList.add("selected");

            description.replaceChildren();

            const title =
                document.createElement("h2");

            title.className = unlocked
                ? "yellow"
                : "trophy-missing-text";

            title.textContent = unlocked
                ? name
                : "Undiscovered";

            const detail =
                document.createElement("p");

            detail.textContent = unlocked
                ? details
                : "You haven't discovered this yet.";

            const status =
                document.createElement("p");

            status.className = unlocked
                ? "green"
                : "trophy-missing-text";

            status.textContent = unlocked
                ? "Collected ✓"
                : "Not collected";

            description.append(
                title,
                detail,
                status
            );

            playButton.hidden =
                !(disc && unlocked);

            if (disc && unlocked) {

                playButton.textContent =
                    currentMusicDisc === disc.id &&
                    !birthdayMusicPlayer.paused
                        ? "Pause Song"
                        : "Play Song";

                playButton.onclick = async () => {

                    if (
                        currentMusicDisc === disc.id &&
                        !birthdayMusicPlayer.paused
                    ) {

                        birthdayMusicPlayer.pause();

                        playButton.textContent =
                            "Play Song";

                        return;
                    }

                    if (currentMusicDisc !== disc.id) {

                        birthdayMusicPlayer.pause();

                        currentMusicDisc = disc.id;

                        birthdayMusicPlayer.src =
                            disc.file;
                    }

                    try {

                        await birthdayMusicPlayer.play();

                        playButton.textContent =
                            "Pause Song";

                    } catch (error) {

                        playButton.textContent =
                            "Music unavailable";
                    }
                };
            }
        };

        grid.appendChild(frame);
    }


    // ======================================
    // DISPLAY COLLECTIONS
    // ======================================

    function renderTrophyRoom() {

        grid.replaceChildren();

        playButton.hidden = true;

        screen.querySelectorAll(
            ".trophy-room-tabs button"
        ).forEach(button => {

            button.classList.toggle(
                "selected",
                button.dataset.tab === currentTab
            );
        });

        description.innerHTML = `
            <h2 class="yellow">
                Your Collection
            </h2>

            <p>
                Select an item to discover its story.
            </p>
        `;


        // ITEMS

        if (currentTab === "items") {

            trophyItems.forEach(item => {

                let itemName = item.name;

                let itemDescription =
                    item.description;

                if (
                    item.name === "Wolf Companion" &&
                    typeof customHundName !== "undefined"
                ) {

                    itemName = customHundName;
                }

                if (
                    item.name === "Wolf Name Tag" &&
                    typeof customHundName !== "undefined"
                ) {

                    itemDescription =
                        "Your best friend's name: " +
                        customHundName;
                }

                createTrophyFrame(
                    itemName,
                    trophyIcon(item.icon),
                    trophyHasAchievement(
                        item.achievement
                    ),
                    itemDescription
                );
            });
        }


        // GIFTS

        if (currentTab === "gifts") {

            for (let i = 1; i <= 5; i++) {

                createTrophyFrame(
                    "Birthday Gift " + i,
                    trophyIcon("chest"),
                    unlockedGifts >= i,
                    "Birthday gift " + i +
                    " of your five hidden surprises."
                );
            }
        }


        // MUSIC DISCS

        if (currentTab === "music") {

            musicDiscs.forEach(disc => {

                createTrophyFrame(
                    disc.name,
                    musicDiscIcon(disc.color),
                    collectedMusicDiscs.has(disc.id),
                    "A music disc discovered during your adventure.",
                    disc
                );
            });
        }


        // ACHIEVEMENTS

        if (currentTab === "awards") {

            birthdayAdvancements.forEach(award => {

                createTrophyFrame(
                    award.name,
                    trophyIcon(award.icon),
                    trophyHasAchievement(award.name),
                    award.description
                );
            });
        }

        updateTrophyCounters();
    }

    screen.querySelectorAll(
        ".trophy-room-tabs button"
    ).forEach(button => {

        button.onclick = () => {

            sound("click");

            currentTab = button.dataset.tab;

            renderTrophyRoom();
        };
    });


    // ======================================
    // CLOSE TROPHY ROOM
    // ======================================

    function updateTrophyPlayback() {

        if (!playButton.hidden) {

            playButton.textContent = "Play Song";
        }
    }

    birthdayMusicPlayer.addEventListener(
        "ended",
        updateTrophyPlayback
    );

    continueButton.onclick = () => {

        sound("click");

        birthdayMusicPlayer.removeEventListener(
            "ended",
            updateTrophyPlayback
        );

        screen.remove();

        if (typeof onContinue === "function") {

            onContinue();
        }
    };

    renderTrophyRoom();
}


// ==========================================
// NEW ACHIEVEMENT
// ==========================================

if (!birthdayAdvancements.some(
    award =>
        award.name === "A Birthday to Remember"
)) {

    birthdayAdvancements.push({

        name: "A Birthday to Remember",

        description:
            "Visit your birthday trophy room.",

        icon: "trophy"
    });
}


// ==========================================
// INSERT TROPHY ROOM BEFORE END POEM
// ==========================================

const endPoemBeforeTrophyRoom =
    birthdayEndPoem;

birthdayEndPoem = function () {

    unlockTrophyRoom();

    openTrophyRoom(() => {

        stopBirthdayMusic();

        endPoemBeforeTrophyRoom();
    });
};


// ==========================================
// TROPHY ROOM MAIN MENU BUTTON
// ==========================================

function addTrophyRoomMenuButton() {

    if (page !== 0) return;

    if (app.querySelector(
        "#main-trophy-room-button"
    )) return;

    const optionsButton = Array.from(
        app.querySelectorAll("button")
    ).find(button =>

        button.textContent.trim() === "Options"
    );

    if (!optionsButton) return;

    const trophyButton =
        document.createElement("button");

    trophyButton.id =
        "main-trophy-room-button";

    trophyButton.textContent =
        trophyRoomUnlocked
            ? "Trophy Room"
            : "Trophy Room (Locked)";

    trophyButton.disabled =
        !trophyRoomUnlocked;

    trophyButton.onclick = () => {

        sound("click");

        openTrophyRoom();
    };

    optionsButton.after(trophyButton);
}

const trophyRoomObserver =
    new MutationObserver(
        addTrophyRoomMenuButton
    );

trophyRoomObserver.observe(app, {

    childList: true,

    subtree: true
});

addTrophyRoomMenuButton();


// ==========================================
// RESET TROPHY ROOM ON NEW GAME
// ==========================================

document.addEventListener("click", event => {

    const clickedButton =
        event.target.closest("button");

    if (!clickedButton) return;

    if (
        clickedButton.textContent.trim()
        !== "Start Game"
    ) return;

    trophyRoomUnlocked = false;

    try {

        localStorage.removeItem(
            TROPHY_ROOM_SAVE_KEY
        );

    } catch (error) {}

}, true);

// ==========================================
// BIRTHDAYCRAFT PLAYER XP SYSTEM
// ==========================================

const PLAYER_XP_KEY = "birthdaycraft-player-xp";

const PLAYER_XP_REWARDS_KEY =
    "birthdaycraft-xp-rewards";

const XP_PER_LEVEL = 100;

let playerXP = 0;

let playerXPRewards = new Set();

try {

    playerXP = Math.max(
        0,
        Number(localStorage.getItem(PLAYER_XP_KEY)) || 0
    );

    playerXPRewards = new Set(
        JSON.parse(
            localStorage.getItem(
                PLAYER_XP_REWARDS_KEY
            ) || "[]"
        )
    );

} catch (error) {}


// ==========================================
// SAVE PLAYER XP
// ==========================================

function savePlayerXP() {

    try {

        localStorage.setItem(
            PLAYER_XP_KEY,
            String(playerXP)
        );

        localStorage.setItem(
            PLAYER_XP_REWARDS_KEY,
            JSON.stringify([...playerXPRewards])
        );

    } catch (error) {}
}


// ==========================================
// UPDATE XP BAR
// ==========================================

function updatePlayerXP() {

    const level = Math.floor(
        playerXP / XP_PER_LEVEL
    );

    const progress =
        (playerXP % XP_PER_LEVEL)
        / XP_PER_LEVEL * 100;

    const levelElement =
        document.querySelector("#xp-level");

    const progressElement =
        document.querySelector("#xp-progress");

    if (levelElement) {

        levelElement.textContent = level;

        levelElement.title =
            `${playerXP} Total XP`;
    }

    if (progressElement) {

        progressElement.style.width =
            `${progress}%`;
    }
}


// ==========================================
// XP NOTIFICATION
// ==========================================

function showPlayerXPNotification(
    amount,
    levelUp = false
) {

    const notification =
        document.createElement("div");

    notification.className =
        "player-xp-notification";

    notification.textContent =
        `+${amount} XP`;

    document.body.appendChild(notification);

    setTimeout(() => {

        notification.remove();

    }, 2000);

    if (levelUp) {

        const levelNotification =
            document.createElement("div");

        levelNotification.className =
            "player-level-notification";

        levelNotification.innerHTML = `
            <strong>LEVEL UP!</strong>
            <span>
                Level ${Math.floor(
            playerXP / XP_PER_LEVEL
        )}
            </span>
        `;

        document.body.appendChild(
            levelNotification
        );

        sound("levelup");

        setTimeout(() => {

            levelNotification.remove();

        }, 2500);
    }
}


// ==========================================
// ADD XP
// ==========================================

function addPlayerXP(
    amount,
    rewardId,
    silent = false
) {

    // Prevent earning the same XP twice

    if (playerXPRewards.has(rewardId)) {
        return;
    }

    const oldLevel = Math.floor(
        playerXP / XP_PER_LEVEL
    );

    playerXP += amount;

    playerXPRewards.add(rewardId);

    const newLevel = Math.floor(
        playerXP / XP_PER_LEVEL
    );

    savePlayerXP();

    updatePlayerXP();

    if (!silent) {

        showPlayerXPNotification(
            amount,
            newLevel > oldLevel
        );

        if (newLevel === oldLevel) {

            sound("orb");
        }
    }
}


// ==========================================
// CHECK ALL COLLECTED REWARDS
// ==========================================

function checkPlayerXP(silent = false) {

    // Birthday gifts

    for (
        let i = 1;
        i <= Math.min(unlockedGifts, 5);
        i++
    ) {

        addPlayerXP(
            100,
            `gift-${i}`,
            silent
        );
    }


    // Music discs

    collectedMusicDiscs.forEach(id => {

        addPlayerXP(
            50,
            `music-disc-${id}`,
            silent
        );
    });


    // Achievements

    unlockedAdvancements.forEach(name => {

        addPlayerXP(
            25,
            `achievement-${name}`,
            silent
        );
    });


    // Ender Dragon bonus

    if (
        unlockedAdvancements.has("Free the End")
    ) {

        addPlayerXP(
            250,
            "ender-dragon-bonus",
            silent
        );
    }


    // Rare Pink Sheep bonus

    if (
        unlockedAdvancements.has("Pretty in Pink")
    ) {

        addPlayerXP(
            100,
            "pink-sheep-bonus",
            silent
        );
    }


    // Game completion bonus

    if (
        unlockedAdvancements.has(
            "BirthdayCraft Completed"
        )
    ) {

        addPlayerXP(
            500,
            "game-completed-bonus",
            silent
        );
    }

    updatePlayerXP();
}


// ==========================================
// XP FROM ACHIEVEMENTS
// ==========================================

const unlockBeforePlayerXP =
    unlockAdvancement;

unlockAdvancement = function (name) {

    const result =
        unlockBeforePlayerXP.apply(
            this,
            arguments
        );

    checkPlayerXP();

    return result;
};


// ==========================================
// XP FROM MUSIC DISCS
// ==========================================

const collectBeforePlayerXP =
    collectMusicDisc;

collectMusicDisc = function (id) {

    const result =
        collectBeforePlayerXP.apply(
            this,
            arguments
        );

    checkPlayerXP();

    return result;
};


// ==========================================
// XP FROM GIFTS AND SAVED PROGRESS
// ==========================================

const saveBeforePlayerXP = saveProgress;

saveProgress = function () {

    const result =
        saveBeforePlayerXP.apply(
            this,
            arguments
        );

    checkPlayerXP();

    return result;
};


// ==========================================
// KEEP XP BAR UPDATED
// ==========================================

const inventoryBeforePlayerXP =
    updateInventory;

updateInventory = function () {

    const result =
        inventoryBeforePlayerXP.apply(
            this,
            arguments
        );

    updatePlayerXP();

    return result;
};


// ==========================================
// XP IN TROPHY ROOM
// ==========================================

function addXPToTrophyRoom() {

    const trophyRoom =
        document.querySelector("#trophy-room");

    if (!trophyRoom) return;

    if (
        trophyRoom.querySelector(
            "#trophy-player-xp"
        )
    ) return;

    const summary = trophyRoom.querySelector(
        ".trophy-room-summary"
    );

    if (!summary) return;

    const xpCard =
        document.createElement("div");

    xpCard.id = "trophy-player-xp";

    xpCard.innerHTML = `
        <span class="trophy-xp-label">
            PLAYER EXPERIENCE
        </span>

        <strong>
            Level ${Math.floor(
        playerXP / XP_PER_LEVEL
    )}
        </strong>

        <div class="trophy-xp-bar">
            <div style="
                width: ${playerXP % XP_PER_LEVEL}%;
            "></div>
        </div>

        <span>
            ${playerXP} Total XP
        </span>
    `;

    summary.after(xpCard);
}

const trophyXPObserver =
    new MutationObserver(
        addXPToTrophyRoom
    );

trophyXPObserver.observe(
    document.body,
    {
        childList: true,
        subtree: true
    }
);


// ==========================================
// RESET XP ON NEW GAME
// ==========================================

document.addEventListener(
    "click",
    event => {

        const button =
            event.target.closest("button");

        if (!button) return;

        if (
            button.textContent.trim()
            !== "Start Game"
        ) return;

        playerXP = 0;

        playerXPRewards.clear();

        savePlayerXP();

        updatePlayerXP();

    },
    true
);


// ==========================================
// INITIALIZE PLAYER XP
// ==========================================

checkPlayerXP(true);

updatePlayerXP();

// ==========================================
// BIRTHDAYCRAFT PLAYER HEALTH
// ==========================================

const PLAYER_HEALTH_KEY =
    "birthdaycraft-player-health";

const MAX_PLAYER_HEALTH = 20;

let playerHealth = MAX_PLAYER_HEALTH;

let playerIsDead = false;

let lastPlayerDamage = 0;

try {

    const savedHealth =
        localStorage.getItem(PLAYER_HEALTH_KEY);

    if (savedHealth !== null) {

        playerHealth = Math.max(
            0,
            Math.min(
                MAX_PLAYER_HEALTH,
                Number(savedHealth) || 0
            )
        );
    }

} catch (error) {}


// ==========================================
// SAVE HEALTH
// ==========================================

function savePlayerHealth() {

    try {

        localStorage.setItem(
            PLAYER_HEALTH_KEY,
            String(playerHealth)
        );

    } catch (error) {}
}


// ==========================================
// PIXEL HEART
// ==========================================

function playerHeartIcon(fill) {

    const heartPath =
        "M1 3H4V1H8V3H12V1H16V3H19V10H16V13H13V16H10V19H7V16H4V13H1Z";

    return `
        <svg viewBox="0 0 20 20"
             class="player-health-heart">

            <path
                d="${heartPath}"
                fill="#3d3434"
                stroke="#171717"
            />

            ${fill > 0 ? `
                <svg
                    width="${fill * 20}"
                    height="20"
                    viewBox="0 0 ${fill * 20} 20"
                    overflow="hidden">

                    <path
                        d="${heartPath}"
                        fill="#ef3333"
                        stroke="#721717"
                    />

                    <rect
                        x="4"
                        y="3"
                        width="3"
                        height="3"
                        fill="#ffaaaa"
                    />

                </svg>
            ` : ""}

        </svg>
    `;
}


// ==========================================
// UPDATE HEARTS
// ==========================================

function updatePlayerHealth() {

    const hearts =
        document.querySelector("#hearts");

    if (!hearts) return;

    hearts.innerHTML = "";

    for (let i = 0; i < 10; i++) {

        const fill = Math.max(
            0,
            Math.min(
                1,
                (playerHealth - i * 2) / 2
            )
        );

        hearts.insertAdjacentHTML(
            "beforeend",
            playerHeartIcon(fill)
        );
    }

    hearts.title =
        `${playerHealth / 2} / 10 Hearts`;

    hearts.classList.toggle(
        "player-low-health",
        playerHealth <= 6 &&
        playerHealth > 0
    );
}


// ==========================================
// DAMAGE EFFECT
// ==========================================

function playerDamageEffect() {

    const flash =
        document.createElement("div");

    flash.className = "player-damage-flash";

    document.body.appendChild(flash);

    setTimeout(() => {

        flash.remove();

    }, 400);
}


// ==========================================
// HEALTH NOTIFICATION
// ==========================================

function playerHealthNotification(
    text,
    healing = false
) {

    const notification =
        document.createElement("div");

    notification.className = healing
        ? "player-health-message healing"
        : "player-health-message damage";

    notification.textContent = text;

    document.body.appendChild(notification);

    setTimeout(() => {

        notification.remove();

    }, 1600);
}


// ==========================================
// TAKE DAMAGE
// ==========================================

function damagePlayer(amount = 2) {

    if (playerIsDead) return;

    if (page === 0 || page === 12) return;

    // Prevent multiple hits at once

    const now = Date.now();

    if (now - lastPlayerDamage < 650) {
        return;
    }

    lastPlayerDamage = now;

    playerHealth = Math.max(
        0,
        playerHealth - amount
    );

    savePlayerHealth();

    updatePlayerHealth();

    playerDamageEffect();

    playerHealthNotification(
        `-${amount / 2} ♥`
    );

    if (playerHealth <= 0) {

        showPlayerHealthDeath();
    }
}


// ==========================================
// HEAL PLAYER
// ==========================================

function healPlayer(amount = 4) {

    if (playerIsDead) return;

    const previousHealth = playerHealth;

    playerHealth = Math.min(
        MAX_PLAYER_HEALTH,
        playerHealth + amount
    );

    savePlayerHealth();

    updatePlayerHealth();

    const recovered =
        playerHealth - previousHealth;

    if (recovered > 0) {

        playerHealthNotification(
            `+${recovered / 2} ♥`,
            true
        );

        sound("orb");
    }
}


// ==========================================
// PLAYER DEATH & RESPAWN
// ==========================================

function showPlayerHealthDeath() {

    if (playerIsDead) return;

    playerIsDead = true;

    const screen =
        document.createElement("div");

    screen.id = "player-health-death";

    screen.innerHTML = `

        <h1>You Died!</h1>

        <p>
            StephyB29 experienced a skill issue.
        </p>

        <p class="yellow">
            Being 26 is really taking its toll.
        </p>

        <p>
            Don't worry, beautiful.
        </p>

        <p>
            Your gifts, XP, music discs and
            achievements are safe.
        </p>

        <button id="player-health-respawn">
            Respawn
        </button>

    `;

    document.body.appendChild(screen);

    screen.querySelector(
        "#player-health-respawn"
    ).onclick = () => {

        playerHealth = MAX_PLAYER_HEALTH;

        playerIsDead = false;

        lastPlayerDamage = Date.now();

        savePlayerHealth();

        updatePlayerHealth();

        screen.remove();

        sound("levelup");

        playerHealthNotification(
            "Health Restored!",
            true
        );
    };
}


// ==========================================
// AUTOMATIC DAMAGE FROM HURT SOUND
// ==========================================

const soundBeforePlayerHealth = sound;

sound = function (name) {

    const result =
        soundBeforePlayerHealth.apply(
            this,
            arguments
        );

    if (name === "hurt") {

        damagePlayer(2);
    }

    return result;
};


// ==========================================
// HEAL WHEN COMPLETING A LEVEL
// ==========================================

let previousHealthPage = page;

const showBeforePlayerHealth = show;

show = function (number) {

    const result =
        showBeforePlayerHealth.apply(
            this,
            arguments
        );

    if (
        page === number &&
        number > previousHealthPage &&
        previousHealthPage > 0 &&
        number < 12
    ) {

        healPlayer(4);
    }

    previousHealthPage = page;

    updatePlayerHealth();

    return result;
};


// ==========================================
// KEEP HEARTS UPDATED
// ==========================================

const inventoryBeforePlayerHealth =
    updateInventory;

updateInventory = function () {

    const result =
        inventoryBeforePlayerHealth.apply(
            this,
            arguments
        );

    updatePlayerHealth();

    return result;
};


// ==========================================
// RESET HEALTH ON NEW GAME
// ==========================================

document.addEventListener(
    "click",
    event => {

        const button =
            event.target.closest("button");

        if (!button) return;

        if (
            button.textContent.trim()
            !== "Start Game"
        ) return;

        playerHealth = MAX_PLAYER_HEALTH;

        playerIsDead = false;

        lastPlayerDamage = 0;

        previousHealthPage = 0;

        savePlayerHealth();

        updatePlayerHealth();

    },
    true
);


// ==========================================
// INITIALIZE PLAYER HEALTH
// ==========================================

if (playerHealth <= 0) {

    playerHealth = MAX_PLAYER_HEALTH;

    savePlayerHealth();
}

updatePlayerHealth();

