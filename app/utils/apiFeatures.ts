import { Query, Document } from 'mongoose';

/**
 * APIFeatures - Utility class for advanced querying, filtering, sorting, and pagination
 * 
 * This class provides a fluent interface for building complex MongoDB queries
 * from HTTP request query parameters.
 * 
 * Features:
 * - Advanced filtering (gte, gt, lte, lt)
 * - Sorting
 * - Field limiting
 * - Pagination
 * 
 * Usage:
 * const features = new APIFeatures(Pet.find(), req.query)
 *   .filter()
 *   .sort()
 *   .limitFields()
 *   .paginate();
 * const pets = await features.query;
 */
class APIFeatures {
  query: Query<Document[], Document>;
  queryString: any;

  constructor(query: Query<Document[], Document>, queryString: any) {
    this.query = query;
    this.queryString = queryString;
  }

  /**
   * Filter - Advanced filtering with operators (gte, gt, lte, lt)
   */
  filter(): APIFeatures {
    const queryObj = { ...this.queryString };
    const excludedFields = ['page', 'sort', 'limit', 'fields'];
    excludedFields.forEach((el) => delete queryObj[el]);

    // Advanced filtering - convert gte, gt, lte, lt to MongoDB operators
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));

    return this;
  }

  /**
   * Sort - Sort results by specified fields
   */
  sort(): APIFeatures {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      // Default sort by creation date (newest first)
      this.query = this.query.sort('-createdAt');
    }

    return this;
  }

  /**
   * LimitFields - Select only specified fields
   */
  limitFields(): APIFeatures {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      // Exclude __v by default
      this.query = this.query.select('-__v');
    }

    return this;
  }

  /**
   * Paginate - Implement pagination
   */
  paginate(): APIFeatures {
    const page = (this.queryString.page as number) * 1 || 1;
    const limit = (this.queryString.limit as number) * 1 || 100;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);

    return this;
  }
}

export default APIFeatures;

