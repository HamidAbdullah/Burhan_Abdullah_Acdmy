import { IsIn, IsUUID, Matches, Length, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import {
  staffRoles,
  type Signup,
  type StaffOffer,
} from "../../../../packages/contracts";
export class Mail {
  @ApiProperty({ example: "adult-demo@example.test" })
  @Matches(/^[a-z0-9-]{1,60}@example\.test$/)
  email!: string;
}
export class Login extends Mail {
  @ApiProperty({ format: "password", writeOnly: true })
  @IsString()
  @Length(12, 128)
  password!: string;
}
export class Registration extends Login implements Signup {
  @ApiProperty({ enum: ["adult", "guardian"] })
  @IsIn(["adult", "guardian"])
  kind!: Signup["kind"];
}
export class Code {
  @ApiProperty({ writeOnly: true }) @IsString() @Length(6, 512) code!: string;
}
export class Reset extends Code {
  @ApiProperty({ format: "password", writeOnly: true })
  @IsString()
  @Length(12, 128)
  password!: string;
}
export class Profile {
  @ApiProperty({ enum: ["Cedar", "Olive", "Palm"] })
  @IsIn(["Cedar", "Olive", "Palm"])
  alias!: string;
}
export class Offer implements StaffOffer {
  @ApiProperty() @IsUUID() recipientId!: string;
  @ApiProperty({ enum: staffRoles })
  @IsIn(staffRoles)
  role!: StaffOffer["role"];
}
export class Status {
  @ApiProperty({ enum: ["ACTIVE", "SUSPENDED", "REVOKED"] })
  @IsIn(["ACTIVE", "SUSPENDED", "REVOKED"])
  state!: "ACTIVE" | "SUSPENDED" | "REVOKED";
}
export class Relation {
  @ApiProperty() @IsUUID() guardianId!: string;
}
export class Assignment {
  @ApiProperty() @IsUUID() teacherId!: string;
}
