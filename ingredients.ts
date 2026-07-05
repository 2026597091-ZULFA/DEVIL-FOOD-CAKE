import { Ingredient } from '../types';

export const CORRECT_INGREDIENTS: Ingredient[] = [
  {
    name: "All-purpose flour",
    type: "correct",
    emoji: "🥣",
    color: "#E2D4C9",
    fact: "Provides the gluten structure that binds the cake together, keeping it solid yet tender."
  },
  {
    name: "Unsweetened cocoa powder",
    type: "correct",
    emoji: "🤎",
    color: "#5C3A21",
    fact: "Gives Devil's Food Cake its intense, rich chocolate flavor. Being naturally acidic, it reacts with baking soda to help the cake rise!"
  },
  {
    name: "Baking soda",
    type: "correct",
    emoji: "🧪",
    color: "#E5E7EB",
    fact: "The key leavener! Devil's Food Cake gets its classic deep color, reddish tint, and tender crumb from baking soda reacting with acidic cocoa powder."
  },
  {
    name: "Baking powder",
    type: "correct",
    emoji: "📦",
    color: "#F3F4F6",
    fact: "Works alongside baking soda as a secondary leavener to guarantee a light, airy, and fluffy chocolate texture."
  },
  {
    name: "Salt",
    type: "correct",
    emoji: "🧂",
    color: "#FFFFFF",
    fact: "An essential flavor enhancer! It balances the sweetness and intensifies the natural rich chocolate notes."
  },
  {
    name: "Granulated sugar",
    type: "correct",
    emoji: "🍚",
    color: "#F9FAFB",
    fact: "Sweetens the cake, locks in moisture to keep it soft, and tenderizes the overall crumb structure."
  },
  {
    name: "Eggs",
    type: "correct",
    emoji: "🥚",
    color: "#FBBF24",
    fact: "Provide structure, moisture, and natural emulsifiers that bind the fat and liquids together into a smooth batter."
  },
  {
    name: "Milk",
    type: "correct",
    emoji: "🥛",
    color: "#EFF6FF",
    fact: "Adds moisture, calcium, and fats that enrich the cake's crumb, making it softer, creamier, and richer."
  },
  {
    name: "Vegetable oil",
    type: "correct",
    emoji: "🍾",
    color: "#FDE047",
    fact: "The secret to an ultra-moist cake! Unlike solid butter, liquid vegetable oil keeps chocolate cakes extremely soft and light, even when chilled."
  },
  {
    name: "Vanilla extract",
    type: "correct",
    emoji: "💧",
    color: "#78350F",
    fact: "Acts as a flavor booster! Vanilla rounds out and deepens the sweetness and complexity of the cocoa flavor."
  },
  {
    name: "Hot coffee (or hot water)",
    type: "correct",
    emoji: "☕",
    color: "#3F2314",
    fact: "Used to 'bloom' (dissolve) the cocoa powder, releasing its maximum chocolate aroma. It also creates an incredibly silky, liquid batter."
  }
];

export const INCORRECT_INGREDIENTS: Ingredient[] = [
  {
    name: "Cheese",
    type: "incorrect",
    emoji: "🧀",
    color: "#FBBF24",
    fact: "Great on pizza, but cheese in a chocolate cake would create a gooey, salty, and cheese-smelling disaster!"
  },
  {
    name: "Garlic",
    type: "incorrect",
    emoji: "🧄",
    color: "#FEF3C7",
    fact: "Amazing for garlic bread and pasta, but strong garlic oil would completely ruin the sweet chocolate aroma!"
  },
  {
    name: "Onion",
    type: "incorrect",
    emoji: "🧅",
    color: "#F472B6",
    fact: "A savory cooking staple that would make your chocolate cake smell and taste like French onion soup!"
  },
  {
    name: "Soy sauce",
    type: "incorrect",
    emoji: "🛢️",
    color: "#1F2937",
    fact: "Way too salty and umami-heavy! It would overwhelm the sweet chocolate flavor with a dark, salty soup taste."
  },
  {
    name: "Chicken",
    type: "incorrect",
    emoji: "🍗",
    color: "#D97706",
    fact: "A protein powerhouse for dinner, but nobody wants pieces of poultry in their soft, fluffy chocolate cake!"
  },
  {
    name: "Tuna",
    type: "incorrect",
    emoji: "🐟",
    color: "#60A5FA",
    fact: "Fishy seafood flavors and sweet cocoa chocolate absolutely do not mix. Keep the tuna far from the mixing bowl!"
  },
  {
    name: "Lettuce",
    type: "incorrect",
    emoji: "🥬",
    color: "#34D399",
    fact: "A crisp salad green that would wilt, turn watery, and lose all its fresh crunch in a hot, baking oven."
  },
  {
    name: "Ketchup",
    type: "incorrect",
    emoji: "🍅",
    color: "#EF4444",
    fact: "Acidic, sweet, and tangy, but tomato ketchup would make your chocolate cake taste sour, vinegary, and bizarre."
  },
  {
    name: "Rice",
    type: "incorrect",
    emoji: "🌾",
    color: "#F3F4F6",
    fact: "Grains of rice belong in a main dish or a creamy rice pudding, not in a smooth, velvety cake crumb."
  },
  {
    name: "Chili powder",
    type: "incorrect",
    emoji: "🌶️",
    color: "#DC2626",
    fact: "While some Mexican hot chocolates use a dash of chili, a standard Devil's Food Cake relies on smooth, sweet cocoa and shouldn't be spicy!"
  },
  {
    name: "Mayonnaise",
    type: "incorrect",
    emoji: "🍼",
    color: "#FEF3C7",
    fact: "While mayo is made of eggs and oil, standard Devil's Food Cake recipes require clean eggs and pure vegetable oil to avoid a tangy, vinegar flavor."
  },
  {
    name: "Cucumber",
    type: "incorrect",
    emoji: "🥒",
    color: "#10B981",
    fact: "Refreshing in a summer tzatziki or salad, but baking cucumbers would release water and make your cake wet, soggy, and vegetable-flavored."
  }
];

export const ALL_INGREDIENTS = [...CORRECT_INGREDIENTS, ...INCORRECT_INGREDIENTS];
