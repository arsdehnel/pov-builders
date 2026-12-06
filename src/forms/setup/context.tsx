import { createFormHook, createFormHookContexts } from '@tanstack/react-form';
import {
	CheckboxGroupedInput,
	CheckboxGroupInput,
	DateInput,
	NumberInput,
	SelectInput,
	SwitchInput,
	TextareaInput,
	TextInput,
} from './field-components';
import { SubmitButton } from './form-components';

export const { fieldContext, formContext, useFieldContext, useFormContext } = createFormHookContexts();

export const { useAppForm } = createFormHook({
	fieldComponents: {
		CheckboxGroupInput,
		CheckboxGroupedInput,
		DateInput,
		NumberInput,
		SelectInput,
		SwitchInput,
		TextareaInput,
		TextInput,
	},
	formComponents: {
		SubmitButton,
	},
	fieldContext,
	formContext,
});
