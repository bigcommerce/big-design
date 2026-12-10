import { ErrorIcon } from '@bigcommerce/big-design-icons';
import React, {
  Children,
  type ComponentPropsWithoutRef,
  createContext,
  Fragment,
  isValidElement,
  useCallback,
  useMemo,
  useState,
} from 'react';

import { warning } from '../../../utils';
import { Checkbox } from '../../Checkbox';
import { Radio } from '../../Radio';
import { FormControlError } from '../Error';
import { useFormContext } from '../useFormContext';

import { StyledError, StyledGroup, StyledInlineGroup } from './styled';

export interface FormGroupProps extends ComponentPropsWithoutRef<'div'> {
  children?: React.ReactNode;
  errors?: React.ReactNode | React.ReactNode[];
}

type Errors = Record<string, React.ReactNode | React.ReactNode[]>;

interface Context {
  errors?: Errors;
  setErrors?: React.Dispatch<React.SetStateAction<Errors>>;
}

export const FormGroupContext = createContext<Context>({});

export const FormGroup: React.FC<FormGroupProps> = (props) => {
  const { fullWidth } = useFormContext();
  const [childrenErrors, setChildrenErrors] = useState<Record<number, Errors>>({});

  const { children, errors: groupErrors } = props;
  const childrenCount = Children.count(children);
  const inline = !Children.toArray(children).every((child) => {
    return isValidElement(child) && (child.type === Checkbox || child.type === Radio);
  });

  const setChildErrors = useCallback(
    (index: number, action: React.SetStateAction<Errors>) =>
      setChildrenErrors((prevChildrenErrors) => {
        const prevErrors = prevChildrenErrors[index] ?? {};

        return {
          ...prevChildrenErrors,
          [index]: typeof action === 'function' ? action(prevErrors) : action,
        };
      }),
    [],
  );

  const childrenSetErrors = useMemo(
    () =>
      Array.from(
        { length: childrenCount },
        (_, index) => (action: React.SetStateAction<Errors>) => setChildErrors(index, action),
      ),
    [childrenCount, setChildErrors],
  );

  const childrenContextValues = useMemo(
    () =>
      childrenSetErrors.map((setErrors, index) => ({
        errors: childrenErrors[index] ?? {},
        setErrors,
      })),
    [childrenErrors, childrenSetErrors],
  );

  const renderChildren = () =>
    Children.map(children, (child, index) => (
      <FormGroupContext.Provider value={childrenContextValues[index]}>
        {child}
        {!groupErrors && generateErrors(Object.values(childrenContextValues[index].errors))}
      </FormGroupContext.Provider>
    ));

  const renderGroupErrors = () => groupErrors && generateErrors(groupErrors, true);

  return inline ? (
    <StyledInlineGroup $childrenCount={childrenCount} $fullWidth={fullWidth}>
      {renderChildren()}
      {renderGroupErrors()}
    </StyledInlineGroup>
  ) : (
    <StyledGroup>
      {renderChildren()}
      {renderGroupErrors()}
    </StyledGroup>
  );
};

const generateErrors = (
  errors: FormGroupProps['errors'],
  fromGroup = false,
  key?: number,
): React.ReactNode => {
  if (typeof errors === 'string') {
    return (
      <Fragment key={key}>
        <StyledError alignItems="center">
          <ErrorIcon color="danger" />
          <FormControlError>{errors}</FormControlError>
        </StyledError>
      </Fragment>
    );
  }

  if (isValidElement(errors) && errors.type === FormControlError) {
    return (
      <Fragment key={key}>
        <StyledError alignItems="center">
          <ErrorIcon color="danger" />
          {errors}
        </StyledError>
      </Fragment>
    );
  }

  if (Array.isArray(errors)) {
    return errors.map((error, index) => error && generateErrors(error, fromGroup, index));
  }

  if (!errors) {
    return null;
  }

  if (fromGroup) {
    warning(
      'errors must be either a string, FormControlError, or an array of strings or FormControlError components.',
    );
  }
};
