type Resource = {
  id: number;
  title: string;
  minutes: number;
};

const resources: Resource[] = [
  { id: 1, title: 'Основи HTTP/2 та маршрутизації', minutes: 10 },
  { id: 2, title: 'Налаштування DNS і підмереж', minutes: 20 },
  { id: 3, title: 'Асинхронні запити в браузері', minutes: 30 },
];

function selectResources(items: Resource[], maxMinutes: number): Resource[] {
  return items.filter(item => item.minutes <= maxMinutes);
}

const upTo20 = selectResources(resources, 20);
console.log('До 20 хв:', upTo20, 'Кількість:', upTo20.length);

const upTo0 = selectResources(resources, 0);
console.log('До 0 хв:', upTo0, 'Кількість:', upTo0.length);
