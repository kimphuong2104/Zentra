import { IsInt, IsString, Max, Min, MinLength } from "class-validator";

export class CreateReviewDto {
  @IsString()
  orderItemId!: string;

  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @IsString()
  @MinLength(2)
  comment!: string;
}
