let sketchBanner = function(p) {
    let particles = [];
    let waves = [];
    
    p.setup = function() {
        let canvas = p.createCanvas(p.windowWidth, p.windowHeight * 0.7);
        canvas.parent('bannerCanvas');
        canvas.position(0, 0);
        canvas.style('position', 'absolute');
        
        for(let i = 0; i < 100; i++) {
            particles.push({
                x: p.random(p.width),
                y: p.random(p.height),
                z: p.random(-500, 500),
                size: p.random(2, 8),
                speed: p.random(0.5, 2),
                color: p.color(p.random(100, 255), p.random(100, 255), p.random(200, 255))
            });
        }
        
        for(let i = 0; i < 3; i++) {
            waves.push({
                offset: i * 100,
                speed: 0.02 + i * 0.01,
                amplitude: 30 + i * 20
            });
        }
    };
    
    p.draw = function() {
        for(let y = 0; y < p.height; y++) {
            let inter = p.map(y, 0, p.height, 0, 1);
            let c = p.lerpColor(p.color(102, 126, 234), p.color(118, 75, 162), inter);
            p.stroke(c);
            p.line(0, y, p.width, y);
        }
        
        p.noFill();
        waves.forEach((wave, index) => {
            p.stroke(255, 255, 255, 30);
            p.strokeWeight(2);
            p.beginShape();
            for(let x = 0; x < p.width + 10; x += 10) {
                let y = p.height / 2 + p.sin((x + wave.offset) * 0.01 + p.frameCount * wave.speed) * wave.amplitude;
                p.vertex(x, y);
            }
            p.endShape();
            wave.offset += wave.speed * 10;
        });
        
        particles.forEach(particle => {
            let scale = p.map(particle.z, -500, 500, 0.5, 2);
            let alpha = p.map(particle.z, -500, 500, 50, 255);
            
            p.noStroke();
            p.fill(particle.color.levels[0], particle.color.levels[1], particle.color.levels[2], alpha);
            p.circle(particle.x, particle.y, particle.size * scale);
            
            particle.z += particle.speed;
            particle.y += p.sin(p.frameCount * 0.02 + particle.x * 0.01) * 0.5;
            
            if(particle.z > 500) {
                particle.z = -500;
                particle.x = p.random(p.width);
                particle.y = p.random(p.height);
            }
        });
        
        p.stroke(255, 255, 255, 30);
        p.strokeWeight(1);
        for(let i = 0; i < particles.length; i++) {
            for(let j = i + 1; j < particles.length; j++) {
                let d = p.dist(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
                if(d < 100) {
                    p.line(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
                }
            }
        }
        
        if(p.mouseX > 0 && p.mouseX < p.width && p.mouseY > 0 && p.mouseY < p.height) {
            particles.forEach(particle => {
                let d = p.dist(p.mouseX, p.mouseY, particle.x, particle.y);
                if(d < 150) {
                    let angle = p.atan2(particle.y - p.mouseY, particle.x - p.mouseX);
                    particle.x += p.cos(angle) * 2;
                    particle.y += p.sin(angle) * 2;
                }
            });
        }
    };
    
    p.windowResized = function() {
        p.resizeCanvas(p.windowWidth, p.windowHeight * 0.7);
    };
};

let sketch3D = function(p) {
    let particles = [];
    let time = 0;
    
    p.setup = function() {
        let canvas = p.createCanvas(800, 600, p.WEBGL);
        canvas.parent('canvas3d');
        
        for(let i = 0; i < 150; i++) {
            let orbit = p.random(1, 3.5);
            let speed = p.random(0.002, 0.006);
            let angle = p.random(p.TWO_PI);
            let radius = orbit * 80;
            
            particles.push({
                orbitRadius: radius,
                angle: angle,
                speed: speed,
                y: p.random(-80, 80),
                size: p.random(4, 10),
                hue: p.random(0, 360),
                brightness: p.random(200, 255),
                distance: 0,
                baseY: p.random(-80, 80)
            });
        }
    };
    
    p.draw = function() {
        p.background(5, 5, 15);
        
        p.ambientLight(150);
        p.directionalLight(255, 180, 80, 0, -1, -0.5);
        
        p.camera(0, -100, 300, 0, 0, 0, 0, 1, 0);
        
        drawSun(p, time);
        
        particles.forEach((particle, index) => {
            particle.angle += particle.speed;
            particle.y = particle.baseY + p.sin(time * 0.002 + index) * 40;
            
            let x = p.cos(particle.angle) * particle.orbitRadius;
            let z = p.sin(particle.angle) * particle.orbitRadius;
            let y = particle.y;
            
            let mouseX3D = p.map(p.mouseX, 0, p.width, -p.width/2, p.width/2);
            let mouseY3D = p.map(p.mouseY, 0, p.height, p.height/2, -p.height/2);
            let mouseDist = p.dist(mouseX3D, mouseY3D, x, z);
            
            let repelDistance = 180;
            if(mouseDist < repelDistance) {
                let repelForce = p.map(mouseDist, 0, repelDistance, 1, 0);
                let angle = p.atan2(z - mouseY3D, x - mouseX3D);
                x += p.cos(angle) * repelForce * 100;
                z += p.sin(angle) * repelForce * 100;
            }
            
            if(p.mouseIsPressed && mouseDist < 250) {
                let attractForce = p.map(mouseDist, 0, 250, 0.08, 0);
                x = p.lerp(x, mouseX3D, attractForce);
                z = p.lerp(z, mouseY3D, attractForce);
            }
            
            p.push();
            p.translate(x, y, z);
            
            let brightness = p.map(mouseDist, 0, 300, 255, particle.brightness);
            
            p.colorMode(p.HSB);
            p.fill(particle.hue, 255, brightness, 255);
            p.colorMode(p.RGB);
            
            p.noStroke();
            p.sphere(particle.size);
            
            p.pop();
        });
        
        time++;
    };
    
    function drawSun(p, t) {
        p.push();
        
        
        let sunSize = 50 + 8 * p.sin(t * 0.004);
        
       
        let mouseDist = p.dist(
            p.map(p.mouseX, 0, p.width, -p.width/2, p.width/2),
            p.map(p.mouseY, 0, p.height, p.height/2, -p.height/2),
            0, 0
        );
        
        if(mouseDist < 250) {
            sunSize *= 1 + (1 - mouseDist / 250) * 0.5;
        }
        

        p.fill(255, 220, 0);
        p.noStroke();
        p.sphere(sunSize);
        
        p.pop();
    }
    
    p.windowResized = function() {
        let w = p.min(800, window.innerWidth - 40);
        let h = (w / 800) * 600;
        p.resizeCanvas(w, h);
    };
    
    // remove blocking mousePressed handler so default touch scrolling is not prevented
};


let sketch2D = function(p) {
    let particles = [];
    
    p.setup = function() {
        let canvas = p.createCanvas(400, 300);
        canvas.parent('canvas2d');
        
        for(let i = 0; i < 50; i++) {
            particles.push({
                x: p.random(p.width),
                y: p.random(p.height),
                vx: p.random(-1, 1),
                vy: p.random(-1, 1),
                size: p.random(3, 8)
            });
        }
    };
    
    p.draw = function() {
        p.background(102, 126, 234, 20);
        
        particles.forEach(particle => {
            p.noStroke();
            p.fill(255, 255, 255, 200);
            p.circle(particle.x, particle.y, particle.size);
            
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            if(particle.x < 0 || particle.x > p.width) particle.vx *= -1;
            if(particle.y < 0 || particle.y > p.height) particle.vy *= -1;
        });
        
        p.stroke(255, 255, 255, 50);
        p.strokeWeight(1);
        for(let i = 0; i < particles.length; i++) {
            for(let j = i + 1; j < particles.length; j++) {
                let d = p.dist(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
                if(d < 80) {
                    p.line(particles[i].x, particles[i].y, particles[j].x, particles[j].y);
                }
            }
        }
    };
    
    p.windowResized = function() {
        let w = p.min(400, window.innerWidth - 40);
        let h = (w / 400) * 300;
        p.resizeCanvas(w, h);
    };
};

new p5(sketchBanner);
new p5(sketch3D);
new p5(sketch2D);


setTimeout(() => {
    const bannerDiv = document.getElementById('bannerCanvas');
    const content = document.createElement('div');
    content.className = 'banner-content';
    content.innerHTML = '<h1>Diseño que Inspira</h1><p>Transformando ideas en experiencias visuales extraordinarias</p>';
    bannerDiv.appendChild(content);
}, 100);

function checkScroll() {
    const cards = document.querySelectorAll('.service-card, .portfolio-item');
    cards.forEach((card, index) => {
        const cardTop = card.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        
        if(cardTop < windowHeight - 100) {
            setTimeout(() => {
                card.classList.add('visible');
            }, index * 100);
        }
    });
}

window.addEventListener('scroll', checkScroll);
window.addEventListener('load', checkScroll);


function toggleMenu() {
    const nav = document.getElementById('mainNav');
    nav.classList.toggle('active');
}

document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', () => {
        const nav = document.getElementById('mainNav');
        nav.classList.remove('active');
    });
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if(target) {
            const headerHeight = 70;
            const targetPosition = target.offsetTop - headerHeight;
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});
