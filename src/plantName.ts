/** The rules of the API for the name of a plant, for react-hook-form. */
export const plantNameRules = {
  validate: (value: string) => {
    const { length } = value.trim();
    return (length >= 3 && length <= 50) || 'Plant name must be between 3 and 50 characters';
  }
};
