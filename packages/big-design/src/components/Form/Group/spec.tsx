import { theme } from '@bigcommerce/big-design-theme';
import { render, screen } from '@testing-library/react';
import React from 'react';
import { css } from 'styled-components';
import 'jest-styled-components';

import { Input } from '../../Input';
import { FormControlError } from '../Error';

import { StyledError } from './styled';

import { FormGroup } from './';

test('renders a form group', () => {
  const { container } = render(<FormGroup />);

  expect(container.firstChild).toMatchSnapshot();
});

test('renders group with input', () => {
  const { container } = render(
    <FormGroup>
      <Input />
    </FormGroup>,
  );

  expect(container.querySelector('input')).toBeInTheDocument();
});

test('renders group and input with error', () => {
  const error = 'Error';

  render(
    <FormGroup>
      <Input error={error} />
    </FormGroup>,
  );

  expect(screen.getByText(error)).toBeInTheDocument();
});

test('renders group and nested input with error', () => {
  const error = 'Error';

  render(
    <FormGroup>
      <div>
        <Input error={error} />
      </div>
    </FormGroup>,
  );

  expect(screen.getByText(error)).toBeInTheDocument();
});

test('renders group with error prop', () => {
  const error = 'Error';

  render(
    <FormGroup errors={error}>
      <Input />
    </FormGroup>,
  );

  expect(screen.getByText(error)).toBeInTheDocument();
});

test('renders error prop with an array of errors', () => {
  const errors = ['Error 1', 'Error 2', 'Error 3'];

  render(
    <FormGroup errors={errors}>
      <Input />
    </FormGroup>,
  );

  errors.forEach((error) => expect(screen.getByText(error)).toBeInTheDocument());
});

test('renders error with FormControlError element', () => {
  const testId = 'test';
  const errors = <FormControlError data-testid={testId}>Error</FormControlError>;

  render(
    <FormGroup errors={errors}>
      <Input />
    </FormGroup>,
  );

  expect(screen.getByTestId(testId)).toBeInTheDocument();
});

test('renders error prop with an array of FormControlError elements', () => {
  const testIds = ['test_1', 'test_2', 'test_3'];
  const errors = testIds.map((id) => (
    <FormControlError data-testid={id} key={id}>
      Error
    </FormControlError>
  ));

  render(
    <FormGroup errors={errors}>
      <Input />
    </FormGroup>,
  );

  testIds.forEach((id) => expect(screen.getByTestId(id)).toBeInTheDocument());
});

test('does not render invalid errors', () => {
  const testId = 'test';
  const errors = [
    'Error',
    <FormControlError key="1">Error</FormControlError>,
    <div data-testid="testId" key="2">
      Error
    </div>,
  ];

  render(
    <FormGroup errors={errors}>
      <Input />
    </FormGroup>,
  );

  expect(screen.queryByTestId(testId)).not.toBeInTheDocument();
});

const isAfter = (element: Node, reference: Node) =>
  reference.compareDocumentPosition(element) === Node.DOCUMENT_POSITION_FOLLOWING;

test('renders an input error after its input and before the next input', () => {
  const error = 'First name is required';

  render(
    <FormGroup>
      <Input error={error} label="First name" />
      <Input label="Middle name" />
      <Input label="Last name" />
    </FormGroup>,
  );

  const errorMessage = screen.getByText(error);

  expect(isAfter(errorMessage, screen.getByLabelText('First name'))).toBe(true);
  expect(isAfter(errorMessage, screen.getByLabelText('Middle name'))).toBe(false);
  expect(isAfter(errorMessage, screen.getByLabelText('Last name'))).toBe(false);
});

test('renders each input error after its own input without duplicating errors', () => {
  const firstNameError = 'First name is required';
  const lastNameError = 'Last name is required';

  render(
    <FormGroup>
      <Input error={firstNameError} label="First name" />
      <Input label="Middle name" />
      <Input error={lastNameError} label="Last name" />
    </FormGroup>,
  );

  const firstNameErrorMessage = screen.getByText(firstNameError);
  const lastNameErrorMessage = screen.getByText(lastNameError);
  const middleNameInput = screen.getByLabelText('Middle name');
  const lastNameInput = screen.getByLabelText('Last name');

  expect(isAfter(firstNameErrorMessage, screen.getByLabelText('First name'))).toBe(true);
  expect(isAfter(firstNameErrorMessage, middleNameInput)).toBe(false);
  expect(isAfter(lastNameErrorMessage, middleNameInput)).toBe(true);
  expect(isAfter(lastNameErrorMessage, lastNameInput)).toBe(true);
  expect(screen.getAllByText(/is required$/)).toHaveLength(2);
});

test('does not render an input error after the input error is cleared', () => {
  const error = 'First name is required';
  const { rerender } = render(
    <FormGroup>
      <Input error={error} label="First name" />
      <Input label="Last name" />
    </FormGroup>,
  );

  rerender(
    <FormGroup>
      <Input label="First name" />
      <Input label="Last name" />
    </FormGroup>,
  );

  expect(screen.queryByText(error)).not.toBeInTheDocument();
});

test('does not render an input error after the input is unmounted', () => {
  const error = 'Last name is required';
  const { rerender } = render(
    <FormGroup>
      <Input label="First name" />
      <Input error={error} label="Last name" />
    </FormGroup>,
  );

  rerender(
    <FormGroup>
      <Input label="First name" />
    </FormGroup>,
  );

  expect(screen.queryByText(error)).not.toBeInTheDocument();
});

test('renders an input error after its input when a previous input is unmounted', () => {
  const error = 'Last name is required';
  const { rerender } = render(
    <FormGroup>
      <Input label="First name" />
      <Input error={error} label="Last name" />
    </FormGroup>,
  );

  rerender(
    <FormGroup>
      <Input error={error} label="Last name" />
    </FormGroup>,
  );

  expect(screen.getAllByText(error)).toHaveLength(1);
  expect(isAfter(screen.getByText(error), screen.getByLabelText('Last name'))).toBe(true);
});

test('renders only the group errors after the last input when inputs also have errors', () => {
  const groupError = 'Full name is required';
  const firstNameError = 'First name is required';
  const lastNameError = 'Last name is required';

  render(
    <FormGroup errors={groupError}>
      <Input error={firstNameError} label="First name" />
      <Input error={lastNameError} label="Last name" />
    </FormGroup>,
  );

  expect(screen.getAllByText(groupError)).toHaveLength(1);
  expect(isAfter(screen.getByText(groupError), screen.getByLabelText('Last name'))).toBe(true);
  expect(screen.queryByText(firstNameError)).not.toBeInTheDocument();
  expect(screen.queryByText(lastNameError)).not.toBeInTheDocument();
});

test('renders a nested input error after the child that wraps the input', () => {
  const error = 'First name is required';

  render(
    <FormGroup>
      <div data-testid="first-name-wrapper">
        <Input error={error} label="First name" />
      </div>
      <Input label="Last name" />
    </FormGroup>,
  );

  const errorMessage = screen.getByText(error);
  const wrapper = screen.getByTestId('first-name-wrapper');

  expect(isAfter(errorMessage, wrapper)).toBe(true);
  expect(wrapper).not.toContainElement(errorMessage);
  expect(isAfter(errorMessage, screen.getByLabelText('Last name'))).toBe(false);
});

test('renders an input error after its input when inputs are reordered', () => {
  const error = 'First name is required';
  const { rerender } = render(
    <FormGroup>
      <Input error={error} key="first-name" label="First name" />
      <Input key="last-name" label="Last name" />
    </FormGroup>,
  );

  rerender(
    <FormGroup>
      <Input key="last-name" label="Last name" />
      <Input error={error} key="first-name" label="First name" />
    </FormGroup>,
  );

  expect(screen.getAllByText(error)).toHaveLength(1);
  expect(isAfter(screen.getByText(error), screen.getByLabelText('First name'))).toBe(true);
  expect(isAfter(screen.getByText(error), screen.getByLabelText('Last name'))).toBe(true);
});

test('renders an input error after its input when an input is added before it', () => {
  const error = 'Last name is required';
  const { rerender } = render(
    <FormGroup>
      <Input error={error} key="last-name" label="Last name" />
    </FormGroup>,
  );

  rerender(
    <FormGroup>
      <Input key="first-name" label="First name" />
      <Input error={error} key="last-name" label="Last name" />
    </FormGroup>,
  );

  expect(screen.getAllByText(error)).toHaveLength(1);
  expect(isAfter(screen.getByText(error), screen.getByLabelText('Last name'))).toBe(true);
});

test('renders input errors after a fragment child that wraps several inputs', () => {
  const firstNameError = 'First name is required';
  const middleNameError = 'Middle name is required';

  render(
    <FormGroup>
      <>
        <Input error={firstNameError} label="First name" />
        <Input error={middleNameError} label="Middle name" />
      </>
      <Input label="Last name" />
    </FormGroup>,
  );

  const lastNameInput = screen.getByLabelText('Last name');

  expect(isAfter(screen.getByText(firstNameError), screen.getByLabelText('Middle name'))).toBe(
    true,
  );
  expect(isAfter(screen.getByText(firstNameError), lastNameInput)).toBe(false);
  expect(isAfter(screen.getByText(middleNameError), lastNameInput)).toBe(false);
});

test('renders an input error after its input when the group has four inputs', () => {
  const error = 'First name is required';

  const { container } = render(
    <FormGroup>
      <Input error={error} label="First name" />
      <Input label="Middle name" />
      <Input label="Last name" />
      <Input label="Nickname" />
    </FormGroup>,
  );

  expect(isAfter(screen.getByText(error), screen.getByLabelText('First name'))).toBe(true);
  expect(isAfter(screen.getByText(error), screen.getByLabelText('Middle name'))).toBe(false);
  expect(container.firstChild).not.toHaveStyleRule('order', '1', {
    media: `(min-width:${theme.breakpointValues.tablet})`,
    modifier: css`
      ${StyledError}
    `,
  });
});

test('orders errors after all inputs on tablet and wider when the group has three inputs', () => {
  const { container } = render(
    <FormGroup>
      <Input error="First name is required" label="First name" />
      <Input label="Middle name" />
      <Input label="Last name" />
    </FormGroup>,
  );

  expect(container.firstChild).toHaveStyleRule('order', '1', {
    media: `(min-width:${theme.breakpointValues.tablet})`,
    modifier: css`
      ${StyledError}
    `,
  });
});

test('orders errors after all inputs on tablet and wider when the group has two inputs', () => {
  const { container } = render(
    <FormGroup>
      <Input error="First name is required" label="First name" />
      <Input label="Last name" />
    </FormGroup>,
  );

  expect(container.firstChild).toHaveStyleRule('order', '1', {
    media: `(min-width:${theme.breakpointValues.tablet})`,
    modifier: css`
      ${StyledError}
    `,
  });
});

test('does not order errors when the group has one input', () => {
  const { container } = render(
    <FormGroup>
      <Input error="First name is required" label="First name" />
    </FormGroup>,
  );

  expect(container.firstChild).not.toHaveStyleRule('order', '1', {
    media: `(min-width:${theme.breakpointValues.tablet})`,
    modifier: css`
      ${StyledError}
    `,
  });
});
