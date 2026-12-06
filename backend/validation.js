export function validate(schema, value) {
  const result = schema.safeParse(value)
  if (!result.success) {
    return {
      data: null,
      response: {
        status: 400,
        body: {
          message: 'Please check the highlighted fields.',
          fieldErrors: result.error.flatten().fieldErrors,
        },
      },
    }
  }
  return { data: result.data, response: null }
}
