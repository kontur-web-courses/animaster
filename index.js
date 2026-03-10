const animasterInstance = animaster();
addListeners();

function addListeners() {
    let heartBeatingAnimation = null;
    let moveAndHideAnimation = null;
    document.getElementById('fadeInPlay')
        .addEventListener('click', function () {
            const block = document.getElementById('fadeInBlock');
            if (block.classList.contains('hide')) {
                animasterInstance.fadeIn(block, 5000);
            } else {
                animasterInstance.fadeOut(block, 5000);
            }
        });

    document.getElementById('movePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('moveBlock');
            animasterInstance.move(block, 1000, {x: 100, y: 10});
        });

    document.getElementById('scalePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('scaleBlock');
            animasterInstance.scale(block, 1000, 1.25);
        });

    document.getElementById('moveAndHidePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('moveAndHideBlock');
            moveAndHideAnimation = animasterInstance.moveAndHide(block, 1000);
        });

    document.getElementById('showAndHidePlay')
        .addEventListener('click', function () {
            const block = document.getElementById('showAndHideBlock');
            animasterInstance.showAndHide(block, 1000);
        });

    document.getElementById('heartBeatingPlay')
        .addEventListener('click', function () {
            const block = document.getElementById('heartBeatingBlock');
            heartBeatingAnimation = animasterInstance.heartBeating(block);
        });

    document.getElementById('heartBeatingStop')
        .addEventListener('click', function () {
            if (heartBeatingAnimation) {
                heartBeatingAnimation.stop();
            }
        });

    document.getElementById('moveAndHideReset')
        .addEventListener('click', function () {
            if (moveAndHideAnimation) {
                moveAndHideAnimation.reset();
            }
        });

    const worryAnimationHandler = animaster()
        .addMove(200, {x: 80, y: 0})
        .addMove(200, {x: 0, y: 0})
        .addMove(200, {x: 80, y: 0})
        .addMove(200, {x: 0, y: 0})
        .buildHandler();

    document
        .getElementById('worryAnimationBlock')
        .addEventListener('click', worryAnimationHandler);
}

/**
 * Основная функция "Анимастера".
 * Возвращает объект с методами для запуска и конструирования анимаций.
 */
function animaster() {
    // элементарные операции
    function _fadeIn(element, duration) {
        element.style.transitionDuration = `${duration}ms`;
        element.classList.remove('hide');
        element.classList.add('show');
    }

    function _fadeOut(element, duration) {
        element.style.transitionDuration = `${duration}ms`;
        element.classList.remove('show');
        element.classList.add('hide');
    }

    function _move(element, duration, translation) {
        element.style.transitionDuration = `${duration}ms`;
        element.style.transform = getTransform(translation, null);
    }

    function _scale(element, duration, ratio) {
        element.style.transitionDuration = `${duration}ms`;
        element.style.transform = getTransform(null, ratio);
    }

    // служебные функции сброса
    function resetFadeIn(element) {
        element.classList.remove('show');
        element.classList.add('hide');
        element.style.transitionDuration = null;
    }

    function resetFadeOut(element) {
        element.classList.remove('hide');
        element.classList.add('show');
        element.style.transitionDuration = null;
    }

    function resetMoveAndScale(element) {
        element.style.transitionDuration = null;
        element.style.transform = null;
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

    const anim = {
        _steps: [],

        // публичные одноразовые анимации на базе шагов
        fadeIn(element, duration) {
            return animaster()
                .addFadeIn(duration)
                .play(element);
        },

        fadeOut(element, duration) {
            return animaster()
                .addFadeOut(duration)
                .play(element);
        },

        move(element, duration, translation) {
            return animaster()
                .addMove(duration, translation)
                .play(element);
        },

        scale(element, duration, ratio) {
            return animaster()
                .addScale(duration, ratio)
                .play(element);
        },

        resetFadeIn,
        resetFadeOut,
        resetMoveAndScale,

        addMove(duration, translation) {
            this._steps.push({
                type: 'move',
                duration,
                translation,
            });
            return this;
        },

        addScale(duration, ratio) {
            this._steps.push({
                type: 'scale',
                duration,
                ratio,
            });
            return this;
        },

        addFadeIn(duration) {
            this._steps.push({
                type: 'fadeIn',
                duration,
            });
            return this;
        },

        addFadeOut(duration) {
            this._steps.push({
                type: 'fadeOut',
                duration,
            });
            return this;
        },

        addDelay(duration) {
            this._steps.push({
                type: 'delay',
                duration,
            });
            return this;
        },

        play(element, cycled = false) {
            const steps = this._steps;
            const timers = [];
            let stopped = false;

            const initial = {
                classList: Array.from(element.classList),
                transitionDuration: element.style.transitionDuration,
                transform: element.style.transform,
            };

            function applyStep(step) {
                switch (step.type) {
                    case 'move':
                        _move(element, step.duration, step.translation);
                        break;
                    case 'scale':
                        _scale(element, step.duration, step.ratio);
                        break;
                    case 'fadeIn':
                        _fadeIn(element, step.duration);
                        break;
                    case 'fadeOut':
                        _fadeOut(element, step.duration);
                        break;
                    case 'delay':
                    default:
                        break;
                }
            }

            function runOnce() {
                let time = 0;
                steps.forEach((step) => {
                    const id = setTimeout(() => {
                        if (!stopped) {
                            applyStep(step);
                        }
                    }, time);
                    timers.push(id);
                    time += step.duration;
                });
                return time;
            }

            const totalDuration = runOnce();
            let intervalId = null;

            if (cycled && totalDuration > 0) {
                intervalId = setInterval(() => {
                    if (!stopped) {
                        runOnce();
                    }
                }, totalDuration);
            }

            function stop() {
                stopped = true;
                timers.forEach(clearTimeout);
                if (intervalId) {
                    clearInterval(intervalId);
                }
            }

            function reset() {
                stop();

                // вернуть положение и размер
                resetMoveAndScale(element);

                // вернуть видимость
                if (initial.classList.includes('hide')) {
                    resetFadeIn(element);
                } else {
                    resetFadeOut(element);
                }
            }

            return {
                stop,
                reset,
            };
        },

        // сложные анимации на базе add... и play
        moveAndHide(element, duration) {
            return animaster()
                .addMove((duration * 2) / 5, { x: 100, y: 20 })
                .addFadeOut((duration * 3) / 5)
                .play(element);
        },

        showAndHide(element, duration) {
            const step = duration / 3;
            return animaster()
                .addFadeIn(step)
                .addDelay(step)
                .addFadeOut(step)
                .play(element);
        },

        heartBeating(element) {
            return animaster()
                .addScale(500, 1.4)
                .addScale(500, 1)
                .play(element, true);
        },

        buildHandler() {
            const self = this;
            return function () {
                self.play(this);
            };
        },
    };

    return anim;
}
