export class Review {
  author!: string;
  rating!: number;
  reviewText!: string;
  createdOn?: Date;
}

export class Location {
  _id!: string;
  name!: string;
  distance!: number;
  address!: string;
  rating!: number;
  facilities!: string[];
  reviews!: Review[];
  coords!: {
    type: string;
    coordinates: number[];
  };
  openingTimes!: any[];
}