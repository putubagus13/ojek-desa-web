import { useMutation } from '@tanstack/react-query';
import { requestQuote } from './api';

export const useQuote = () => useMutation({ mutationFn: requestQuote });
