addListeners();

let heartBeatingControl = null;
let moveAndHideControl = null;
const _steps = [];

function addListeners() {
    document.getElementById('fadeInPlay')
        .addEventListener('click', function () {
            const block = document.getElementById('fadeInBlock');
            animaster()
                .addFadeIn(5000)
                .play(block);
        });

    document.getElementById('movePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('moveBlock');
            //animaster().move(block, 1000, {x: 100, y: 10});
            animaster()
                .addMove(1000, {x: 100, y: 10})
                .play(block);
        });

    document.getElementById('scalePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('scaleBlock');
            animaster()
                .addScale(1000, 1.25)
                .play(block);
        });

    document.getElementById('fadeOutPlay')
        .addEventListener('click', function () {
            const block = document.getElementById('fadeOutBlock');
            animaster()
                .addFadeOut(1000)
                .play(block);
        });

    document.getElementById('moveAndHidePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('moveAndHideBlock');
            moveAndHideControl = animaster().moveAndHide(block, 1000);
        });

    document.getElementById('showAndHidePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('showAndHideBlock');
            animaster().showAndHide(block, 1000);
        });

    document.getElementById('heartBeatingPlay')
        .addEventListener('click', function () {
            const block = document.getElementById('heartBeatingBlock');
            heartBeatingControl = animaster().heartBeating(block);
        });

    document.getElementById('heartBeatingStop')
        .addEventListener('click', function () {
            const block = document.getElementById('heartBeatingBlock');
            heartBeatingControl.stop();
            heartBeatingControl = null;
        });
    document.getElementById('reset')
        .addEventListener('click', function () {
            const block = document.getElementById('reset');
            moveAndHideControl.stop();
            moveAndHideControl = null;
        });
}

function getTransform(translation, ratio) {
    const result = [];
    if (translation) {
        result.push(`translate(${translation.x}px,${translation.y}px)`);
    }
    if (ratio) {
        result.push(`scale(${ratio})`);
    }
    return result.join(' ');
}

function animaster() {
    return {
        _steps: [],
        scale: function (element, duration, ratio) {
            element.style.transitionDuration =  `${duration}ms`;
            element.style.transform = getTransform(null, ratio);
        },
        move: function (element, duration, translation) {
            element.style.transitionDuration = `${duration}ms`;
            element.style.transform = getTransform(translation, null);
        },
        fadeIn: function (element, duration) {
            element.style.transitionDuration =  `${duration}ms`;
            element.classList.remove('hide');
            element.classList.add('show');
        },
        fadeOut: function (element, duration) {
            element.style.transitionDuration =  `${duration}ms`;
            element.classList.remove('show');
            element.classList.add('hide');
        },
        moveAndHide: function(element, duration) {
            const movementDuration = 0.4 * duration;
            const hidingDuration = 0.6 * duration;

            const originalTransform = element.style.transform;
            const originalTransition = element.style.transition;
            const hadHideClass = element.classList.contains('hide');

            this.addMove(movementDuration, { x: 100, y: 10 }).play(element);
            this.addFadeOut(hidingDuration).play(element);

            element.style.transition = `transform ${movementDuration}ms, opacity ${hidingDuration}ms`;

            return {
                stop: function() {
                    element.style.transition = 'none';
                    void element.offsetHeight;

                    if (!hadHideClass) {
                        element.classList.remove('hide');
                    }
                    element.style.transform = originalTransform || null;
                    element.style.transition = originalTransition || null;
                }
            };
        },
        showAndHide: function (element, duration) {
            const segmentDuration = duration / 3;
            this.addFadeIn(segmentDuration).play(element);
            setTimeout(this.fadeOut, segmentDuration, element, segmentDuration);
        },
        heartBeating: function (element, duration=500, cycled=true) {
            const bigHeartScale = 1.4;
            const smallHeartScale = 1.0;
            let turn = 0;
            if (cycled){
                const interval = setInterval(() => {
                if (turn === 0){
                    this.addScale(duration, bigHeartScale).play(element);
                }
                else if (turn === 1){
                    this.addScale(duration, smallHeartScale).play(element);
                }
                turn = (turn + 1) % 2;
            }, duration);
            }
            return {
                stop: function(){
                    clearInterval(interval);
                }
            };
        },
        resetFadeIn: function (element){
            element.classList.remove("show");
            element.style.transitionDuration = null;
        },
        resetFadeOut: function (element){
            element.classList.remove("hide");
            element.style.transitionDuration = null;
        },
        resetMoveAndScale: function (element){
            element.style.transform = null;
            element.style.transitionDuration = null;
        },
        resetButton: function (){

        },
        addMove: function (duration, translation) {
            _steps.push({
                name: "Move",
                duration: duration,
                args: [translation],
                execute: function (element) {
                    element.style.transitionDuration = `${duration}ms`;
                    element.style.transform = getTransform(translation, null);
                    //this.move(element, duration, this.args[0]);
                }
            });
            return this;
        },
        addScale: function (duration, ratio) {
            _steps.push({
                name: "Scale",
                duration: duration,
                args: [ratio],
                execute: function (element) {
                    element.style.transitionDuration =  `${duration}ms`;
                    element.style.transform = getTransform(null, ratio);
                }
            });
            return this;
        },
        addFadeOut: function (duration) {
            _steps.push({
                name: "FadeOut",
                duration: duration,
                args: [],
                execute: function (element) {
                    element.style.transitionDuration =  `${duration}ms`;
                    element.classList.remove('show');
                    element.classList.add('hide');
                }
            });
            return this;
        },
        addFadeIn: function (duration) {
            _steps.push({
                name: "FadeIn",
                duration: duration,
                args: [],
                execute: function (element) {
                    element.style.transitionDuration =  `${duration}ms`;
                    element.classList.remove('hide');
                    element.classList.add('show');
                }
            });
            return this;
        },
        play: function (element) {
            while(_steps.length > 0){
                _steps.pop().execute(element);
            }
        }
    }
}
