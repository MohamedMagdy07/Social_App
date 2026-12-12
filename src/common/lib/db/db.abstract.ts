import {
    HydratedDocument,
    Model,
    PopulateOptions,
    ProjectionType,
    QueryFilter,
    QueryOptions,
    SortOrder,
    UpdateQuery
} from "mongoose";
export interface FindManyOptions {
    skip?: number;
    limit?: number;
    sort?: Record<string, SortOrder>;
    populate?: PopulateOptions | PopulateOptions[];
}

export abstract class DBAbstract<T> {
    protected constructor(protected readonly model: Model<T>) {
    }

    async create(data: Partial<T>): Promise<HydratedDocument<T>> {
        return this.model.create(data);
    }

    async update(filter: QueryFilter<T>, data: UpdateQuery<T>, options?: QueryOptions<T>): Promise<HydratedDocument<T>|null> {
        return await this.model.findOneAndUpdate(filter, data, options);
    }

    async delete(filter: QueryFilter<T>) {
        return await this.model.deleteOne(filter);
    }
    async getOne(filter: QueryFilter<T>, projection?: ProjectionType<T>): Promise<HydratedDocument<T> | null> {
        return this.model.findOne(filter, projection);
    }
    async getMany(filter: QueryFilter<T>, options: FindManyOptions = {}): Promise<HydratedDocument<T>[]> {
        const query = this.model.find(filter);
        if (options.sort) query.sort(options.sort);
        if (options.skip !== undefined) query.skip(options.skip);
        if (options.limit !== undefined) query.limit(options.limit);
        if (options.populate) query.populate(options.populate);
        return query.exec();
    }
    async count(filter: QueryFilter<T>): Promise<number> {
        return this.model.countDocuments(filter);
    }
}
