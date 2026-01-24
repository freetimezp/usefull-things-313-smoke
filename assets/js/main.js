import * as THREE from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.159.0/three.module.js";

/* ------------------ RENDERER ------------------ */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
renderer.setClearColor(0x050507, 1);
document.body.appendChild(renderer.domElement);

/* ------------------ SCENE / CAMERA ------------------ */
const scene = new THREE.Scene();

// fog: subtle dark-blue variant
scene.fog = new THREE.FogExp2(0x050812, 0.12);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 9;

/* ------------------ LOGO CANVAS ------------------ */
const logoCanvas = document.createElement("canvas");
logoCanvas.width = 1024;
logoCanvas.height = 512;
const ctx = logoCanvas.getContext("2d");

ctx.font = "bold 200px Arial";
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillStyle = "white";
ctx.fillText("SMOKE", 512, 256);

const logoTexture = new THREE.CanvasTexture(logoCanvas);

/* ------------------ LOGO ------------------ */
const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 2),
    new THREE.MeshBasicMaterial({
        map: logoTexture,
        transparent: true,
    })
);
scene.add(logo);

/* ------------------ LOGO GLOW ------------------ */
const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 2.3),
    new THREE.MeshBasicMaterial({
        map: logoTexture,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
    })
);
glow.position.z = -0.02;
scene.add(glow);

/* ------------------ LIGHT RAYS ------------------ */
const rayCanvas = document.createElement("canvas");
rayCanvas.width = 256;
rayCanvas.height = 1024;
const rctx = rayCanvas.getContext("2d");

const grad = rctx.createLinearGradient(128, 0, 128, 1024);
grad.addColorStop(0, "rgba(255,255,255,0)");
grad.addColorStop(0.5, "rgba(255,255,255,0.18)");
grad.addColorStop(1, "rgba(255,255,255,0)");

rctx.fillStyle = grad;
rctx.fillRect(0, 0, 256, 1024);

const rayTexture = new THREE.CanvasTexture(rayCanvas);
const rayGroup = new THREE.Group();
scene.add(rayGroup);

for (let i = 0; i < 7; i++) {
    const ray = new THREE.Mesh(
        new THREE.PlaneGeometry(1.2, 9),
        new THREE.MeshBasicMaterial({
            map: rayTexture,
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        })
    );
    ray.position.x = (Math.random() - 0.5) * 2;
    ray.rotation.z = Math.random() * 0.4 - 0.2;
    ray.userData.speed = 0.15 + Math.random() * 0.15;
    rayGroup.add(ray);
}

/* ------------------ SMOKE TEXTURE ------------------ */
const smokeCanvas = document.createElement("canvas");
smokeCanvas.width = 256;
smokeCanvas.height = 256;
const sctx = smokeCanvas.getContext("2d");

const sGrad = sctx.createRadialGradient(128, 128, 20, 128, 128, 128);
sGrad.addColorStop(0, "rgba(255,255,255,0.4)");
sGrad.addColorStop(1, "rgba(255,255,255,0)");

sctx.fillStyle = sGrad;
sctx.fillRect(0, 0, 256, 256);

const smokeTexture = new THREE.CanvasTexture(smokeCanvas);

/* ------------------ SMOKE ------------------ */
const smokeGroup = new THREE.Group();
scene.add(smokeGroup);
const smokePlanes = [];

for (let i = 0; i < 36; i++) {
    const mat = new THREE.MeshLambertMaterial({
        map: smokeTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.3,
    });

    const smoke = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), mat);

    smoke.position.set((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2, 1 + i * 0.12);

    smoke.rotation.z = Math.random() * Math.PI;
    smoke.userData.baseOpacity = mat.opacity;

    smokeGroup.add(smoke);
    smokePlanes.push(smoke);
}

/* ------------------ LIGHT ------------------ */
scene.add(new THREE.DirectionalLight(0xffffff, 0.4));

/* ------------------ FILM GRAIN ------------------ */
const grainCanvas = document.createElement("canvas");
grainCanvas.width = 256;
grainCanvas.height = 256;
const gctx = grainCanvas.getContext("2d");
for (let i = 0; i < 30000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const v = Math.random() * 255;
    gctx.fillStyle = `rgba(${v},${v},${v},0.05)`;
    gctx.fillRect(x, y, 1, 1);
}
const grain = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(grainCanvas),
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
    })
);
grain.position.z = 5;
scene.add(grain);

/* ------------------ ANIMATION ------------------ */
const clock = new THREE.Clock();
let reveal = 0;

const blink = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 2.2),
    new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    })
);
blink.position.z = 0.05; // in front of logo
blink.position.x = -6; // start off-screen left
scene.add(blink);

const blinkSpeed = 4; // units per second
let blinkActive = false; // will start after logo reveal
let revealStartTime = 0;

/* ------------------ RESIZE ------------------ */
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

const lettersGroup = new THREE.Group();
scene.add(lettersGroup);

const lettersArray = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const numLetters = 200;

for (let i = 0; i < numLetters; i++) {
    const letter = lettersArray[Math.floor(Math.random() * lettersArray.length)];

    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    const fontSize = 48 + Math.random() * 48; // random font size
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "white";
    ctx.filter = "blur(20px)";
    ctx.fillText(letter, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);

    const mat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.position.set((Math.random() - 0.5) * 8, -5 - Math.random() * 2, -1); // start below view
    mesh.userData = {
        velocity: 0.02 + Math.random() * 0.03,
        scaleFactor: 0.5 + Math.random() * 1.2,
        opacitySpeed: 0.5 + Math.random() * 0.5,
    };

    lettersGroup.add(mesh);
}

function animate() {
    const t = clock.getElapsedTime();
    reveal = Math.min(1, t * 0.12);

    // camera push-in
    camera.position.z = 9 - reveal * 1.5;

    // smoke clear
    smokePlanes.forEach((p) => {
        p.rotation.z += 0.0006;
        const d = Math.hypot(p.position.x, p.position.y);
        const r = reveal * 2.3;
        const fade = THREE.MathUtils.clamp((d - r) * 1.5, 0, 1);
        p.material.opacity = p.userData.baseOpacity * fade;
    });

    smokeGroup.rotation.z = t * 0.02;

    // glow pulse
    glow.material.opacity = THREE.MathUtils.smoothstep(reveal, 0.4, 1) * (0.3 + Math.sin(t * 2) * 0.04);

    // light rays
    rayGroup.children.forEach((r, i) => {
        r.rotation.z += r.userData.speed * 0.0006;
        r.material.opacity = 0.12 + Math.sin(t * 0.6 + i) * 0.04;
    });

    // warm → cold shift (dark blue tone)
    scene.fog.color.setRGB(0.03 + (1 - reveal) * 0.03, 0.05, 0.1 + (1 - reveal) * 0.05);

    // other animations...
    if (reveal >= 1 && !blinkActive) {
        blinkActive = true;
        revealStartTime = t;
    }

    if (blinkActive) {
        blink.position.x = -6 + (t - revealStartTime) * blinkSpeed;

        // fade in/out
        const progress = (blink.position.x + 6) / 12; // -6 -> 6
        blink.material.opacity = Math.sin(progress * Math.PI) / 4;

        // reset sweep
        if (blink.position.x > 6) {
            blink.position.x = -6;
            revealStartTime = t;
        }

        lettersGroup.children.forEach((mesh) => {
            mesh.position.y += mesh.userData.velocity; // fly up
            mesh.scale.setScalar(mesh.userData.scaleFactor + mesh.position.y * 0.05); // scale up slightly
            mesh.material.opacity -= 0.008 * mesh.userData.opacitySpeed; // fade out

            // optional: add slight rotation for natural effect
            mesh.rotation.z += 0.01 * (Math.random() - 0.5);

            // reset or remove if fully faded
            if (mesh.material.opacity <= 0 || mesh.position.y > 5) {
                mesh.position.y = -5 - Math.random() * 2; // reset bottom
                mesh.material.opacity = 0.8;
                mesh.scale.setScalar(mesh.userData.scaleFactor);
            }
        });
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();
