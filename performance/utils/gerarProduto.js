import faker from "k6/x/faker"

export function gerarProduto() {
    return {
        name: faker.product.productName(),
        description: faker.product.productDescription(),
        categoryId: faker.numbers.uintRange(1, 50),
        price: faker.payment.price(1, 10000),
        stock: faker.numbers.uintRange(0, 100),
    }
};