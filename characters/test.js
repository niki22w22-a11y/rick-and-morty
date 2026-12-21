const words = ["Hello", "world", "It"];

const newWords = words.map(function (item, index) {
    console.log(item, index);
    return item.toUpperCase();
});

console.log(newWords);
//map это метод массива создает новый измениенный массив