import { DataTypes } from 'sequelize';
import {
  Model,
  Column,
  Table,
  PrimaryKey,
  Default,
  HasMany,
  BelongsTo,
  ForeignKey,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
} from 'sequelize-typescript';
import { v4 as uuidv4 } from 'uuid';

@Table({
  tableName: 'user',
  timestamps: true, // Ensures `createdAt` and `updatedAt` are managed by Sequelize
  paranoid: true,  // Enables soft deletion (`deletedAt` will be auto-managed)
})
export class User extends Model<User> {
  @PrimaryKey
  @Default(uuidv4)
  @Column({ type: DataTypes.UUID, allowNull: false, field: 'user_id' })
  userId: string;

  @Column({
    allowNull: true,
    type: DataTypes.STRING,
    unique: true,
    field: 'unique_id',
  })
  uniqueId: string;

  @Column({ allowNull: false, type: DataTypes.STRING })
  username: string;

  @Column({ allowNull: true, field: 'first_name', type: DataTypes.STRING })
  firstName: string;

  @Column({ allowNull: true, field: 'last_name', type: DataTypes.STRING })
  lastName: string;

  @Column({
    type: DataTypes.STRING,
    allowNull: false,
  })
  email: string;

  @Column({ allowNull: false, type: DataTypes.STRING })
  password: string;

  @Column({ type: DataTypes.TEXT })
  phone: DataTypes.TextDataType;

  @Column({ field: 'country_code' })
  countryCode: string;

  @Column({ type: DataTypes.STRING })
  address: string;

  @Column({ type: DataTypes.BOOLEAN, field: 'is_active', defaultValue: false })
  isActive: boolean;

  @Column({
    allowNull: true,
    type: DataTypes.STRING,
    field: 'old_password_one',
  })
  oldPasswordOne: string;

  @Column({
    allowNull: true,
    type: DataTypes.STRING,
    field: 'old_password_two',
  })
  oldPasswordTwo: string;

  @Column({
    type: DataTypes.ENUM(
      'ADMIN',
      'FEEDBACK_AGENT',
      'SUB_ADMIN',
      'AREA_MANAGER',
      'OEM',
      'DEALER',
      'EMPLOYEE'
    ),
    defaultValue: 'ADMIN',
  })
  role: string;

  @Column({
    type: DataTypes.STRING(500),
    field: 'profile_img',
    allowNull: true,
  })
  profileImg: string;

  @ForeignKey(() => User)
  @Column({
    type: DataTypes.UUID,
    field: 'parent_user_id',
    allowNull: true,
  })
  parentUserId: string;

  @BelongsTo(() => User)
  parentUser: User;

  // Auto-managed timestamps
  @CreatedAt
  @Column({ type: DataTypes.DATE, field: 'created_at' })
  createdAt: Date;

  @UpdatedAt
  @Column({ type: DataTypes.DATE, field: 'updated_at' })
  updatedAt: Date;

  // Soft deletion timestamp (if `paranoid: true`)
  @DeletedAt
  @Column({ type: DataTypes.DATE, field: 'deleted_at', allowNull: true })
  deletedAt: Date;
}
