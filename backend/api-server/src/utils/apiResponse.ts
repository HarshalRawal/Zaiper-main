interface ApiResponseOptions<T = any> {
    data?: T;
    message?: string;
    statusCode?: number;
  }
  
  export const apiResponse = <T>({
    data,
    message = "Success",
    statusCode = 200,
  }: ApiResponseOptions<T>) => {
    return {
      status: statusCode < 400 ? "success" : "error",
      statusCode,
      message,
      data,
    };
  };
  