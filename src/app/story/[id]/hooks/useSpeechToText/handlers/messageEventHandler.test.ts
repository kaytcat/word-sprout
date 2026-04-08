import { MessageEventHandler } from './messageEventHandler';

describe('MessageEventHandler', () => {
  let mockSetSpokenText: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockSetSpokenText = jest.fn();
  });

  it('should parse valid JSON message', () => {
    const validMessage = {
      text: 'hello world',
      type: 'final',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    expect(mockSetSpokenText).toHaveBeenCalled();
  });

  it('should validate message against schema', () => {
    const validMessage = {
      text: 'hello world',
      type: 'final',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    expect(mockSetSpokenText).toHaveBeenCalled();
  });

  it('should reject message missing required type field', () => {
    const invalidMessage = {
      text: 'hello world',
      // missing type
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(invalidMessage),
    });

    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    MessageEventHandler(event, mockSetSpokenText);

    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(mockSetSpokenText).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('should handle message with optional text field missing', () => {
    const messageWithoutText = {
      type: 'heartbeat',
      // text is optional, so this is valid but we should return early
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(messageWithoutText),
    });

    MessageEventHandler(event, mockSetSpokenText);

    // Should not call setSpokenText if text is missing
    expect(mockSetSpokenText).not.toHaveBeenCalled();
  });

  it('should handle message with empty text field', () => {
    const messageWithEmptyText = {
      text: '',
      type: 'transcript',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(messageWithEmptyText),
    });

    MessageEventHandler(event, mockSetSpokenText);

    // Empty string is falsy, so should not call setSpokenText
    expect(mockSetSpokenText).not.toHaveBeenCalled();
  });

  it('should split text by spaces and pass to mergeOverlap', () => {
    const validMessage = {
      text: 'hello world test',
      type: 'final',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    // Get the function that was passed to setSpokenText
    const setStateFunction = mockSetSpokenText.mock.calls[0][0];

    // Call it with previous state
    const newState = setStateFunction(['previous']);

    expect(newState).toEqual(['previous', 'hello', 'world', 'test']);
  });

  it('should handle single word text', () => {
    const validMessage = {
      text: 'hello',
      type: 'transcript',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    const setStateFunction = mockSetSpokenText.mock.calls[0][0];
    const result = setStateFunction(['previous']);

    expect(result).toEqual(['previous', 'hello']);
  });

  it('should handle invalid JSON gracefully', () => {
    const event = new MessageEvent('message', {
      data: 'not valid json {]',
    });

    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    MessageEventHandler(event, mockSetSpokenText);

    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(mockSetSpokenText).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('should handle schema validation errors', () => {
    const invalidMessage = {
      text: 'hello',
      type: 123, // type should be string
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(invalidMessage),
    });

    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    MessageEventHandler(event, mockSetSpokenText);

    expect(consoleErrorSpy).toHaveBeenCalled();
    expect(mockSetSpokenText).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('should call setSpokenText with state update function', () => {
    const validMessage = {
      text: 'hello world',
      type: 'transcript',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    // Verify it's called with a function (state updater pattern)
    expect(mockSetSpokenText).toHaveBeenCalledWith(expect.any(Function));
  });

  it('should handle text with multiple spaces', () => {
    const validMessage = {
      text: 'hello  world   test', // multiple spaces
      type: 'final',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    const setStateFunction = mockSetSpokenText.mock.calls[0][0];
    const result = setStateFunction(['previous']);

    // split(' ') will create empty strings for multiple spaces
    expect(result).toEqual(['previous', 'hello', '', 'world', '', '', 'test']);
  });

  it('should merge results from mergeOverlap into state', () => {
    const expectedResult = ['The', 'hello', 'world'];

    const validMessage = {
      text: 'hello world',
      type: 'final',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    const setStateFunction = mockSetSpokenText.mock.calls[0][0];
    const result = setStateFunction(['The']);

    expect(result).toEqual(expectedResult);
  });

  it('should handle empty previous state', () => {
    const validMessage = {
      text: 'hello world',
      type: 'transcript',
    };

    const event = new MessageEvent('message', {
      data: JSON.stringify(validMessage),
    });

    MessageEventHandler(event, mockSetSpokenText);

    const setStateFunction = mockSetSpokenText.mock.calls[0][0];
    const result = setStateFunction([]);

    expect(result).toEqual(['hello', 'world']);
  });

  it('should log error with original error object', () => {
    const event = new MessageEvent('message', {
      data: 'invalid',
    });

    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    MessageEventHandler(event, mockSetSpokenText);

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'Invalid message from server:',
      expect.any(Error),
    );

    consoleErrorSpy.mockRestore();
  });
});
