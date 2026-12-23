var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// Vdart-comp/desktop/node_modules/react/cjs/react.development.js
var require_react_development = __commonJS({
  "Vdart-comp/desktop/node_modules/react/cjs/react.development.js"(exports, module) {
    "use strict";
    if (true) {
      (function() {
        "use strict";
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ !== "undefined" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart === "function") {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(new Error());
        }
        var ReactVersion = "18.3.1";
        var REACT_ELEMENT_TYPE = Symbol.for("react.element");
        var REACT_PORTAL_TYPE = Symbol.for("react.portal");
        var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
        var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
        var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
        var REACT_PROVIDER_TYPE = Symbol.for("react.provider");
        var REACT_CONTEXT_TYPE = Symbol.for("react.context");
        var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
        var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
        var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
        var REACT_MEMO_TYPE = Symbol.for("react.memo");
        var REACT_LAZY_TYPE = Symbol.for("react.lazy");
        var REACT_OFFSCREEN_TYPE = Symbol.for("react.offscreen");
        var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
        var FAUX_ITERATOR_SYMBOL = "@@iterator";
        function getIteratorFn(maybeIterable) {
          if (maybeIterable === null || typeof maybeIterable !== "object") {
            return null;
          }
          var maybeIterator = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable[FAUX_ITERATOR_SYMBOL];
          if (typeof maybeIterator === "function") {
            return maybeIterator;
          }
          return null;
        }
        var ReactCurrentDispatcher = {
          /**
           * @internal
           * @type {ReactComponent}
           */
          current: null
        };
        var ReactCurrentBatchConfig = {
          transition: null
        };
        var ReactCurrentActQueue = {
          current: null,
          // Used to reproduce behavior of `batchedUpdates` in legacy mode.
          isBatchingLegacy: false,
          didScheduleLegacyUpdate: false
        };
        var ReactCurrentOwner = {
          /**
           * @internal
           * @type {ReactComponent}
           */
          current: null
        };
        var ReactDebugCurrentFrame = {};
        var currentExtraStackFrame = null;
        function setExtraStackFrame(stack) {
          {
            currentExtraStackFrame = stack;
          }
        }
        {
          ReactDebugCurrentFrame.setExtraStackFrame = function(stack) {
            {
              currentExtraStackFrame = stack;
            }
          };
          ReactDebugCurrentFrame.getCurrentStack = null;
          ReactDebugCurrentFrame.getStackAddendum = function() {
            var stack = "";
            if (currentExtraStackFrame) {
              stack += currentExtraStackFrame;
            }
            var impl = ReactDebugCurrentFrame.getCurrentStack;
            if (impl) {
              stack += impl() || "";
            }
            return stack;
          };
        }
        var enableScopeAPI = false;
        var enableCacheElement = false;
        var enableTransitionTracing = false;
        var enableLegacyHidden = false;
        var enableDebugTracing = false;
        var ReactSharedInternals = {
          ReactCurrentDispatcher,
          ReactCurrentBatchConfig,
          ReactCurrentOwner
        };
        {
          ReactSharedInternals.ReactDebugCurrentFrame = ReactDebugCurrentFrame;
          ReactSharedInternals.ReactCurrentActQueue = ReactCurrentActQueue;
        }
        function warn(format) {
          {
            {
              for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
                args[_key - 1] = arguments[_key];
              }
              printWarning("warn", format, args);
            }
          }
        }
        function error(format) {
          {
            {
              for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) {
                args[_key2 - 1] = arguments[_key2];
              }
              printWarning("error", format, args);
            }
          }
        }
        function printWarning(level, format, args) {
          {
            var ReactDebugCurrentFrame2 = ReactSharedInternals.ReactDebugCurrentFrame;
            var stack = ReactDebugCurrentFrame2.getStackAddendum();
            if (stack !== "") {
              format += "%s";
              args = args.concat([stack]);
            }
            var argsWithFormat = args.map(function(item) {
              return String(item);
            });
            argsWithFormat.unshift("Warning: " + format);
            Function.prototype.apply.call(console[level], console, argsWithFormat);
          }
        }
        var didWarnStateUpdateForUnmountedComponent = {};
        function warnNoop(publicInstance, callerName) {
          {
            var _constructor = publicInstance.constructor;
            var componentName = _constructor && (_constructor.displayName || _constructor.name) || "ReactClass";
            var warningKey = componentName + "." + callerName;
            if (didWarnStateUpdateForUnmountedComponent[warningKey]) {
              return;
            }
            error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.", callerName, componentName);
            didWarnStateUpdateForUnmountedComponent[warningKey] = true;
          }
        }
        var ReactNoopUpdateQueue = {
          /**
           * Checks whether or not this composite component is mounted.
           * @param {ReactClass} publicInstance The instance we want to test.
           * @return {boolean} True if mounted, false otherwise.
           * @protected
           * @final
           */
          isMounted: function(publicInstance) {
            return false;
          },
          /**
           * Forces an update. This should only be invoked when it is known with
           * certainty that we are **not** in a DOM transaction.
           *
           * You may want to call this when you know that some deeper aspect of the
           * component's state has changed but `setState` was not called.
           *
           * This will not invoke `shouldComponentUpdate`, but it will invoke
           * `componentWillUpdate` and `componentDidUpdate`.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {?function} callback Called after component is updated.
           * @param {?string} callerName name of the calling function in the public API.
           * @internal
           */
          enqueueForceUpdate: function(publicInstance, callback, callerName) {
            warnNoop(publicInstance, "forceUpdate");
          },
          /**
           * Replaces all of the state. Always use this or `setState` to mutate state.
           * You should treat `this.state` as immutable.
           *
           * There is no guarantee that `this.state` will be immediately updated, so
           * accessing `this.state` after calling this method may return the old value.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {object} completeState Next state.
           * @param {?function} callback Called after component is updated.
           * @param {?string} callerName name of the calling function in the public API.
           * @internal
           */
          enqueueReplaceState: function(publicInstance, completeState, callback, callerName) {
            warnNoop(publicInstance, "replaceState");
          },
          /**
           * Sets a subset of the state. This only exists because _pendingState is
           * internal. This provides a merging strategy that is not available to deep
           * properties which is confusing. TODO: Expose pendingState or don't use it
           * during the merge.
           *
           * @param {ReactClass} publicInstance The instance that should rerender.
           * @param {object} partialState Next partial state to be merged with state.
           * @param {?function} callback Called after component is updated.
           * @param {?string} Name of the calling function in the public API.
           * @internal
           */
          enqueueSetState: function(publicInstance, partialState, callback, callerName) {
            warnNoop(publicInstance, "setState");
          }
        };
        var assign = Object.assign;
        var emptyObject = {};
        {
          Object.freeze(emptyObject);
        }
        function Component(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        Component.prototype.isReactComponent = {};
        Component.prototype.setState = function(partialState, callback) {
          if (typeof partialState !== "object" && typeof partialState !== "function" && partialState != null) {
            throw new Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
          }
          this.updater.enqueueSetState(this, partialState, callback, "setState");
        };
        Component.prototype.forceUpdate = function(callback) {
          this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
        };
        {
          var deprecatedAPIs = {
            isMounted: ["isMounted", "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],
            replaceState: ["replaceState", "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]
          };
          var defineDeprecationWarning = function(methodName, info) {
            Object.defineProperty(Component.prototype, methodName, {
              get: function() {
                warn("%s(...) is deprecated in plain JavaScript React classes. %s", info[0], info[1]);
                return void 0;
              }
            });
          };
          for (var fnName in deprecatedAPIs) {
            if (deprecatedAPIs.hasOwnProperty(fnName)) {
              defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
            }
          }
        }
        function ComponentDummy() {
        }
        ComponentDummy.prototype = Component.prototype;
        function PureComponent(props, context, updater) {
          this.props = props;
          this.context = context;
          this.refs = emptyObject;
          this.updater = updater || ReactNoopUpdateQueue;
        }
        var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
        pureComponentPrototype.constructor = PureComponent;
        assign(pureComponentPrototype, Component.prototype);
        pureComponentPrototype.isPureReactComponent = true;
        function createRef() {
          var refObject = {
            current: null
          };
          {
            Object.seal(refObject);
          }
          return refObject;
        }
        var isArrayImpl = Array.isArray;
        function isArray(a) {
          return isArrayImpl(a);
        }
        function typeName(value) {
          {
            var hasToStringTag = typeof Symbol === "function" && Symbol.toStringTag;
            var type = hasToStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
            return type;
          }
        }
        function willCoercionThrow(value) {
          {
            try {
              testStringCoercion(value);
              return false;
            } catch (e) {
              return true;
            }
          }
        }
        function testStringCoercion(value) {
          return "" + value;
        }
        function checkKeyStringCoercion(value) {
          {
            if (willCoercionThrow(value)) {
              error("The provided key is an unsupported type %s. This value must be coerced to a string before before using it here.", typeName(value));
              return testStringCoercion(value);
            }
          }
        }
        function getWrappedName(outerType, innerType, wrapperName) {
          var displayName = outerType.displayName;
          if (displayName) {
            return displayName;
          }
          var functionName = innerType.displayName || innerType.name || "";
          return functionName !== "" ? wrapperName + "(" + functionName + ")" : wrapperName;
        }
        function getContextName(type) {
          return type.displayName || "Context";
        }
        function getComponentNameFromType(type) {
          if (type == null) {
            return null;
          }
          {
            if (typeof type.tag === "number") {
              error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue.");
            }
          }
          if (typeof type === "function") {
            return type.displayName || type.name || null;
          }
          if (typeof type === "string") {
            return type;
          }
          switch (type) {
            case REACT_FRAGMENT_TYPE:
              return "Fragment";
            case REACT_PORTAL_TYPE:
              return "Portal";
            case REACT_PROFILER_TYPE:
              return "Profiler";
            case REACT_STRICT_MODE_TYPE:
              return "StrictMode";
            case REACT_SUSPENSE_TYPE:
              return "Suspense";
            case REACT_SUSPENSE_LIST_TYPE:
              return "SuspenseList";
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_CONTEXT_TYPE:
                var context = type;
                return getContextName(context) + ".Consumer";
              case REACT_PROVIDER_TYPE:
                var provider = type;
                return getContextName(provider._context) + ".Provider";
              case REACT_FORWARD_REF_TYPE:
                return getWrappedName(type, type.render, "ForwardRef");
              case REACT_MEMO_TYPE:
                var outerName = type.displayName || null;
                if (outerName !== null) {
                  return outerName;
                }
                return getComponentNameFromType(type.type) || "Memo";
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return getComponentNameFromType(init(payload));
                } catch (x) {
                  return null;
                }
              }
            }
          }
          return null;
        }
        var hasOwnProperty = Object.prototype.hasOwnProperty;
        var RESERVED_PROPS = {
          key: true,
          ref: true,
          __self: true,
          __source: true
        };
        var specialPropKeyWarningShown, specialPropRefWarningShown, didWarnAboutStringRefs;
        {
          didWarnAboutStringRefs = {};
        }
        function hasValidRef(config) {
          {
            if (hasOwnProperty.call(config, "ref")) {
              var getter = Object.getOwnPropertyDescriptor(config, "ref").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.ref !== void 0;
        }
        function hasValidKey(config) {
          {
            if (hasOwnProperty.call(config, "key")) {
              var getter = Object.getOwnPropertyDescriptor(config, "key").get;
              if (getter && getter.isReactWarning) {
                return false;
              }
            }
          }
          return config.key !== void 0;
        }
        function defineKeyPropWarningGetter(props, displayName) {
          var warnAboutAccessingKey = function() {
            {
              if (!specialPropKeyWarningShown) {
                specialPropKeyWarningShown = true;
                error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            }
          };
          warnAboutAccessingKey.isReactWarning = true;
          Object.defineProperty(props, "key", {
            get: warnAboutAccessingKey,
            configurable: true
          });
        }
        function defineRefPropWarningGetter(props, displayName) {
          var warnAboutAccessingRef = function() {
            {
              if (!specialPropRefWarningShown) {
                specialPropRefWarningShown = true;
                error("%s: `ref` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", displayName);
              }
            }
          };
          warnAboutAccessingRef.isReactWarning = true;
          Object.defineProperty(props, "ref", {
            get: warnAboutAccessingRef,
            configurable: true
          });
        }
        function warnIfStringRefCannotBeAutoConverted(config) {
          {
            if (typeof config.ref === "string" && ReactCurrentOwner.current && config.__self && ReactCurrentOwner.current.stateNode !== config.__self) {
              var componentName = getComponentNameFromType(ReactCurrentOwner.current.type);
              if (!didWarnAboutStringRefs[componentName]) {
                error('Component "%s" contains the string ref "%s". Support for string refs will be removed in a future major release. This case cannot be automatically converted to an arrow function. We ask you to manually fix this case by using useRef() or createRef() instead. Learn more about using refs safely here: https://reactjs.org/link/strict-mode-string-ref', componentName, config.ref);
                didWarnAboutStringRefs[componentName] = true;
              }
            }
          }
        }
        var ReactElement = function(type, key, ref, self, source, owner, props) {
          var element = {
            // This tag allows us to uniquely identify this as a React Element
            $$typeof: REACT_ELEMENT_TYPE,
            // Built-in properties that belong on the element
            type,
            key,
            ref,
            props,
            // Record the component responsible for creating this element.
            _owner: owner
          };
          {
            element._store = {};
            Object.defineProperty(element._store, "validated", {
              configurable: false,
              enumerable: false,
              writable: true,
              value: false
            });
            Object.defineProperty(element, "_self", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: self
            });
            Object.defineProperty(element, "_source", {
              configurable: false,
              enumerable: false,
              writable: false,
              value: source
            });
            if (Object.freeze) {
              Object.freeze(element.props);
              Object.freeze(element);
            }
          }
          return element;
        };
        function createElement(type, config, children) {
          var propName;
          var props = {};
          var key = null;
          var ref = null;
          var self = null;
          var source = null;
          if (config != null) {
            if (hasValidRef(config)) {
              ref = config.ref;
              {
                warnIfStringRefCannotBeAutoConverted(config);
              }
            }
            if (hasValidKey(config)) {
              {
                checkKeyStringCoercion(config.key);
              }
              key = "" + config.key;
            }
            self = config.__self === void 0 ? null : config.__self;
            source = config.__source === void 0 ? null : config.__source;
            for (propName in config) {
              if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
                props[propName] = config[propName];
              }
            }
          }
          var childrenLength = arguments.length - 2;
          if (childrenLength === 1) {
            props.children = children;
          } else if (childrenLength > 1) {
            var childArray = Array(childrenLength);
            for (var i = 0; i < childrenLength; i++) {
              childArray[i] = arguments[i + 2];
            }
            {
              if (Object.freeze) {
                Object.freeze(childArray);
              }
            }
            props.children = childArray;
          }
          if (type && type.defaultProps) {
            var defaultProps = type.defaultProps;
            for (propName in defaultProps) {
              if (props[propName] === void 0) {
                props[propName] = defaultProps[propName];
              }
            }
          }
          {
            if (key || ref) {
              var displayName = typeof type === "function" ? type.displayName || type.name || "Unknown" : type;
              if (key) {
                defineKeyPropWarningGetter(props, displayName);
              }
              if (ref) {
                defineRefPropWarningGetter(props, displayName);
              }
            }
          }
          return ReactElement(type, key, ref, self, source, ReactCurrentOwner.current, props);
        }
        function cloneAndReplaceKey(oldElement, newKey) {
          var newElement = ReactElement(oldElement.type, newKey, oldElement.ref, oldElement._self, oldElement._source, oldElement._owner, oldElement.props);
          return newElement;
        }
        function cloneElement(element, config, children) {
          if (element === null || element === void 0) {
            throw new Error("React.cloneElement(...): The argument must be a React element, but you passed " + element + ".");
          }
          var propName;
          var props = assign({}, element.props);
          var key = element.key;
          var ref = element.ref;
          var self = element._self;
          var source = element._source;
          var owner = element._owner;
          if (config != null) {
            if (hasValidRef(config)) {
              ref = config.ref;
              owner = ReactCurrentOwner.current;
            }
            if (hasValidKey(config)) {
              {
                checkKeyStringCoercion(config.key);
              }
              key = "" + config.key;
            }
            var defaultProps;
            if (element.type && element.type.defaultProps) {
              defaultProps = element.type.defaultProps;
            }
            for (propName in config) {
              if (hasOwnProperty.call(config, propName) && !RESERVED_PROPS.hasOwnProperty(propName)) {
                if (config[propName] === void 0 && defaultProps !== void 0) {
                  props[propName] = defaultProps[propName];
                } else {
                  props[propName] = config[propName];
                }
              }
            }
          }
          var childrenLength = arguments.length - 2;
          if (childrenLength === 1) {
            props.children = children;
          } else if (childrenLength > 1) {
            var childArray = Array(childrenLength);
            for (var i = 0; i < childrenLength; i++) {
              childArray[i] = arguments[i + 2];
            }
            props.children = childArray;
          }
          return ReactElement(element.type, key, ref, self, source, owner, props);
        }
        function isValidElement(object) {
          return typeof object === "object" && object !== null && object.$$typeof === REACT_ELEMENT_TYPE;
        }
        var SEPARATOR = ".";
        var SUBSEPARATOR = ":";
        function escape(key) {
          var escapeRegex = /[=:]/g;
          var escaperLookup = {
            "=": "=0",
            ":": "=2"
          };
          var escapedString = key.replace(escapeRegex, function(match) {
            return escaperLookup[match];
          });
          return "$" + escapedString;
        }
        var didWarnAboutMaps = false;
        var userProvidedKeyEscapeRegex = /\/+/g;
        function escapeUserProvidedKey(text) {
          return text.replace(userProvidedKeyEscapeRegex, "$&/");
        }
        function getElementKey(element, index) {
          if (typeof element === "object" && element !== null && element.key != null) {
            {
              checkKeyStringCoercion(element.key);
            }
            return escape("" + element.key);
          }
          return index.toString(36);
        }
        function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
          var type = typeof children;
          if (type === "undefined" || type === "boolean") {
            children = null;
          }
          var invokeCallback = false;
          if (children === null) {
            invokeCallback = true;
          } else {
            switch (type) {
              case "string":
              case "number":
                invokeCallback = true;
                break;
              case "object":
                switch (children.$$typeof) {
                  case REACT_ELEMENT_TYPE:
                  case REACT_PORTAL_TYPE:
                    invokeCallback = true;
                }
            }
          }
          if (invokeCallback) {
            var _child = children;
            var mappedChild = callback(_child);
            var childKey = nameSoFar === "" ? SEPARATOR + getElementKey(_child, 0) : nameSoFar;
            if (isArray(mappedChild)) {
              var escapedChildKey = "";
              if (childKey != null) {
                escapedChildKey = escapeUserProvidedKey(childKey) + "/";
              }
              mapIntoArray(mappedChild, array, escapedChildKey, "", function(c) {
                return c;
              });
            } else if (mappedChild != null) {
              if (isValidElement(mappedChild)) {
                {
                  if (mappedChild.key && (!_child || _child.key !== mappedChild.key)) {
                    checkKeyStringCoercion(mappedChild.key);
                  }
                }
                mappedChild = cloneAndReplaceKey(
                  mappedChild,
                  // Keep both the (mapped) and old keys if they differ, just as
                  // traverseAllChildren used to do for objects as children
                  escapedPrefix + // $FlowFixMe Flow incorrectly thinks React.Portal doesn't have a key
                  (mappedChild.key && (!_child || _child.key !== mappedChild.key) ? (
                    // $FlowFixMe Flow incorrectly thinks existing element's key can be a number
                    // eslint-disable-next-line react-internal/safe-string-coercion
                    escapeUserProvidedKey("" + mappedChild.key) + "/"
                  ) : "") + childKey
                );
              }
              array.push(mappedChild);
            }
            return 1;
          }
          var child;
          var nextName;
          var subtreeCount = 0;
          var nextNamePrefix = nameSoFar === "" ? SEPARATOR : nameSoFar + SUBSEPARATOR;
          if (isArray(children)) {
            for (var i = 0; i < children.length; i++) {
              child = children[i];
              nextName = nextNamePrefix + getElementKey(child, i);
              subtreeCount += mapIntoArray(child, array, escapedPrefix, nextName, callback);
            }
          } else {
            var iteratorFn = getIteratorFn(children);
            if (typeof iteratorFn === "function") {
              var iterableChildren = children;
              {
                if (iteratorFn === iterableChildren.entries) {
                  if (!didWarnAboutMaps) {
                    warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead.");
                  }
                  didWarnAboutMaps = true;
                }
              }
              var iterator = iteratorFn.call(iterableChildren);
              var step;
              var ii = 0;
              while (!(step = iterator.next()).done) {
                child = step.value;
                nextName = nextNamePrefix + getElementKey(child, ii++);
                subtreeCount += mapIntoArray(child, array, escapedPrefix, nextName, callback);
              }
            } else if (type === "object") {
              var childrenString = String(children);
              throw new Error("Objects are not valid as a React child (found: " + (childrenString === "[object Object]" ? "object with keys {" + Object.keys(children).join(", ") + "}" : childrenString) + "). If you meant to render a collection of children, use an array instead.");
            }
          }
          return subtreeCount;
        }
        function mapChildren(children, func, context) {
          if (children == null) {
            return children;
          }
          var result = [];
          var count = 0;
          mapIntoArray(children, result, "", "", function(child) {
            return func.call(context, child, count++);
          });
          return result;
        }
        function countChildren(children) {
          var n = 0;
          mapChildren(children, function() {
            n++;
          });
          return n;
        }
        function forEachChildren(children, forEachFunc, forEachContext) {
          mapChildren(children, function() {
            forEachFunc.apply(this, arguments);
          }, forEachContext);
        }
        function toArray(children) {
          return mapChildren(children, function(child) {
            return child;
          }) || [];
        }
        function onlyChild(children) {
          if (!isValidElement(children)) {
            throw new Error("React.Children.only expected to receive a single React element child.");
          }
          return children;
        }
        function createContext(defaultValue) {
          var context = {
            $$typeof: REACT_CONTEXT_TYPE,
            // As a workaround to support multiple concurrent renderers, we categorize
            // some renderers as primary and others as secondary. We only expect
            // there to be two concurrent renderers at most: React Native (primary) and
            // Fabric (secondary); React DOM (primary) and React ART (secondary).
            // Secondary renderers store their context values on separate fields.
            _currentValue: defaultValue,
            _currentValue2: defaultValue,
            // Used to track how many concurrent renderers this context currently
            // supports within in a single renderer. Such as parallel server rendering.
            _threadCount: 0,
            // These are circular
            Provider: null,
            Consumer: null,
            // Add these to use same hidden class in VM as ServerContext
            _defaultValue: null,
            _globalName: null
          };
          context.Provider = {
            $$typeof: REACT_PROVIDER_TYPE,
            _context: context
          };
          var hasWarnedAboutUsingNestedContextConsumers = false;
          var hasWarnedAboutUsingConsumerProvider = false;
          var hasWarnedAboutDisplayNameOnConsumer = false;
          {
            var Consumer = {
              $$typeof: REACT_CONTEXT_TYPE,
              _context: context
            };
            Object.defineProperties(Consumer, {
              Provider: {
                get: function() {
                  if (!hasWarnedAboutUsingConsumerProvider) {
                    hasWarnedAboutUsingConsumerProvider = true;
                    error("Rendering <Context.Consumer.Provider> is not supported and will be removed in a future major release. Did you mean to render <Context.Provider> instead?");
                  }
                  return context.Provider;
                },
                set: function(_Provider) {
                  context.Provider = _Provider;
                }
              },
              _currentValue: {
                get: function() {
                  return context._currentValue;
                },
                set: function(_currentValue) {
                  context._currentValue = _currentValue;
                }
              },
              _currentValue2: {
                get: function() {
                  return context._currentValue2;
                },
                set: function(_currentValue2) {
                  context._currentValue2 = _currentValue2;
                }
              },
              _threadCount: {
                get: function() {
                  return context._threadCount;
                },
                set: function(_threadCount) {
                  context._threadCount = _threadCount;
                }
              },
              Consumer: {
                get: function() {
                  if (!hasWarnedAboutUsingNestedContextConsumers) {
                    hasWarnedAboutUsingNestedContextConsumers = true;
                    error("Rendering <Context.Consumer.Consumer> is not supported and will be removed in a future major release. Did you mean to render <Context.Consumer> instead?");
                  }
                  return context.Consumer;
                }
              },
              displayName: {
                get: function() {
                  return context.displayName;
                },
                set: function(displayName) {
                  if (!hasWarnedAboutDisplayNameOnConsumer) {
                    warn("Setting `displayName` on Context.Consumer has no effect. You should set it directly on the context with Context.displayName = '%s'.", displayName);
                    hasWarnedAboutDisplayNameOnConsumer = true;
                  }
                }
              }
            });
            context.Consumer = Consumer;
          }
          {
            context._currentRenderer = null;
            context._currentRenderer2 = null;
          }
          return context;
        }
        var Uninitialized = -1;
        var Pending = 0;
        var Resolved = 1;
        var Rejected = 2;
        function lazyInitializer(payload) {
          if (payload._status === Uninitialized) {
            var ctor = payload._result;
            var thenable = ctor();
            thenable.then(function(moduleObject2) {
              if (payload._status === Pending || payload._status === Uninitialized) {
                var resolved = payload;
                resolved._status = Resolved;
                resolved._result = moduleObject2;
              }
            }, function(error2) {
              if (payload._status === Pending || payload._status === Uninitialized) {
                var rejected = payload;
                rejected._status = Rejected;
                rejected._result = error2;
              }
            });
            if (payload._status === Uninitialized) {
              var pending = payload;
              pending._status = Pending;
              pending._result = thenable;
            }
          }
          if (payload._status === Resolved) {
            var moduleObject = payload._result;
            {
              if (moduleObject === void 0) {
                error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?", moduleObject);
              }
            }
            {
              if (!("default" in moduleObject)) {
                error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))", moduleObject);
              }
            }
            return moduleObject.default;
          } else {
            throw payload._result;
          }
        }
        function lazy(ctor) {
          var payload = {
            // We use these fields to store the result.
            _status: Uninitialized,
            _result: ctor
          };
          var lazyType = {
            $$typeof: REACT_LAZY_TYPE,
            _payload: payload,
            _init: lazyInitializer
          };
          {
            var defaultProps;
            var propTypes;
            Object.defineProperties(lazyType, {
              defaultProps: {
                configurable: true,
                get: function() {
                  return defaultProps;
                },
                set: function(newDefaultProps) {
                  error("React.lazy(...): It is not supported to assign `defaultProps` to a lazy component import. Either specify them where the component is defined, or create a wrapping component around it.");
                  defaultProps = newDefaultProps;
                  Object.defineProperty(lazyType, "defaultProps", {
                    enumerable: true
                  });
                }
              },
              propTypes: {
                configurable: true,
                get: function() {
                  return propTypes;
                },
                set: function(newPropTypes) {
                  error("React.lazy(...): It is not supported to assign `propTypes` to a lazy component import. Either specify them where the component is defined, or create a wrapping component around it.");
                  propTypes = newPropTypes;
                  Object.defineProperty(lazyType, "propTypes", {
                    enumerable: true
                  });
                }
              }
            });
          }
          return lazyType;
        }
        function forwardRef(render) {
          {
            if (render != null && render.$$typeof === REACT_MEMO_TYPE) {
              error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).");
            } else if (typeof render !== "function") {
              error("forwardRef requires a render function but was given %s.", render === null ? "null" : typeof render);
            } else {
              if (render.length !== 0 && render.length !== 2) {
                error("forwardRef render functions accept exactly two parameters: props and ref. %s", render.length === 1 ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined.");
              }
            }
            if (render != null) {
              if (render.defaultProps != null || render.propTypes != null) {
                error("forwardRef render functions do not support propTypes or defaultProps. Did you accidentally pass a React component?");
              }
            }
          }
          var elementType = {
            $$typeof: REACT_FORWARD_REF_TYPE,
            render
          };
          {
            var ownName;
            Object.defineProperty(elementType, "displayName", {
              enumerable: false,
              configurable: true,
              get: function() {
                return ownName;
              },
              set: function(name) {
                ownName = name;
                if (!render.name && !render.displayName) {
                  render.displayName = name;
                }
              }
            });
          }
          return elementType;
        }
        var REACT_MODULE_REFERENCE;
        {
          REACT_MODULE_REFERENCE = Symbol.for("react.module.reference");
        }
        function isValidElementType(type) {
          if (typeof type === "string" || typeof type === "function") {
            return true;
          }
          if (type === REACT_FRAGMENT_TYPE || type === REACT_PROFILER_TYPE || enableDebugTracing || type === REACT_STRICT_MODE_TYPE || type === REACT_SUSPENSE_TYPE || type === REACT_SUSPENSE_LIST_TYPE || enableLegacyHidden || type === REACT_OFFSCREEN_TYPE || enableScopeAPI || enableCacheElement || enableTransitionTracing) {
            return true;
          }
          if (typeof type === "object" && type !== null) {
            if (type.$$typeof === REACT_LAZY_TYPE || type.$$typeof === REACT_MEMO_TYPE || type.$$typeof === REACT_PROVIDER_TYPE || type.$$typeof === REACT_CONTEXT_TYPE || type.$$typeof === REACT_FORWARD_REF_TYPE || // This needs to include all possible module reference object
            // types supported by any Flight configuration anywhere since
            // we don't know which Flight build this will end up being used
            // with.
            type.$$typeof === REACT_MODULE_REFERENCE || type.getModuleId !== void 0) {
              return true;
            }
          }
          return false;
        }
        function memo(type, compare) {
          {
            if (!isValidElementType(type)) {
              error("memo: The first argument must be a component. Instead received: %s", type === null ? "null" : typeof type);
            }
          }
          var elementType = {
            $$typeof: REACT_MEMO_TYPE,
            type,
            compare: compare === void 0 ? null : compare
          };
          {
            var ownName;
            Object.defineProperty(elementType, "displayName", {
              enumerable: false,
              configurable: true,
              get: function() {
                return ownName;
              },
              set: function(name) {
                ownName = name;
                if (!type.name && !type.displayName) {
                  type.displayName = name;
                }
              }
            });
          }
          return elementType;
        }
        function resolveDispatcher() {
          var dispatcher = ReactCurrentDispatcher.current;
          {
            if (dispatcher === null) {
              error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://reactjs.org/link/invalid-hook-call for tips about how to debug and fix this problem.");
            }
          }
          return dispatcher;
        }
        function useContext(Context) {
          var dispatcher = resolveDispatcher();
          {
            if (Context._context !== void 0) {
              var realContext = Context._context;
              if (realContext.Consumer === Context) {
                error("Calling useContext(Context.Consumer) is not supported, may cause bugs, and will be removed in a future major release. Did you mean to call useContext(Context) instead?");
              } else if (realContext.Provider === Context) {
                error("Calling useContext(Context.Provider) is not supported. Did you mean to call useContext(Context) instead?");
              }
            }
          }
          return dispatcher.useContext(Context);
        }
        function useState2(initialState) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useState(initialState);
        }
        function useReducer(reducer, initialArg, init) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useReducer(reducer, initialArg, init);
        }
        function useRef(initialValue) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useRef(initialValue);
        }
        function useEffect2(create2, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useEffect(create2, deps);
        }
        function useInsertionEffect(create2, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useInsertionEffect(create2, deps);
        }
        function useLayoutEffect2(create2, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useLayoutEffect(create2, deps);
        }
        function useCallback2(callback, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useCallback(callback, deps);
        }
        function useMemo(create2, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useMemo(create2, deps);
        }
        function useImperativeHandle(ref, create2, deps) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useImperativeHandle(ref, create2, deps);
        }
        function useDebugValue(value, formatterFn) {
          {
            var dispatcher = resolveDispatcher();
            return dispatcher.useDebugValue(value, formatterFn);
          }
        }
        function useTransition() {
          var dispatcher = resolveDispatcher();
          return dispatcher.useTransition();
        }
        function useDeferredValue(value) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useDeferredValue(value);
        }
        function useId() {
          var dispatcher = resolveDispatcher();
          return dispatcher.useId();
        }
        function useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot) {
          var dispatcher = resolveDispatcher();
          return dispatcher.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
        }
        var disabledDepth = 0;
        var prevLog;
        var prevInfo;
        var prevWarn;
        var prevError;
        var prevGroup;
        var prevGroupCollapsed;
        var prevGroupEnd;
        function disabledLog() {
        }
        disabledLog.__reactDisabledLog = true;
        function disableLogs() {
          {
            if (disabledDepth === 0) {
              prevLog = console.log;
              prevInfo = console.info;
              prevWarn = console.warn;
              prevError = console.error;
              prevGroup = console.group;
              prevGroupCollapsed = console.groupCollapsed;
              prevGroupEnd = console.groupEnd;
              var props = {
                configurable: true,
                enumerable: true,
                value: disabledLog,
                writable: true
              };
              Object.defineProperties(console, {
                info: props,
                log: props,
                warn: props,
                error: props,
                group: props,
                groupCollapsed: props,
                groupEnd: props
              });
            }
            disabledDepth++;
          }
        }
        function reenableLogs() {
          {
            disabledDepth--;
            if (disabledDepth === 0) {
              var props = {
                configurable: true,
                enumerable: true,
                writable: true
              };
              Object.defineProperties(console, {
                log: assign({}, props, {
                  value: prevLog
                }),
                info: assign({}, props, {
                  value: prevInfo
                }),
                warn: assign({}, props, {
                  value: prevWarn
                }),
                error: assign({}, props, {
                  value: prevError
                }),
                group: assign({}, props, {
                  value: prevGroup
                }),
                groupCollapsed: assign({}, props, {
                  value: prevGroupCollapsed
                }),
                groupEnd: assign({}, props, {
                  value: prevGroupEnd
                })
              });
            }
            if (disabledDepth < 0) {
              error("disabledDepth fell below zero. This is a bug in React. Please file an issue.");
            }
          }
        }
        var ReactCurrentDispatcher$1 = ReactSharedInternals.ReactCurrentDispatcher;
        var prefix;
        function describeBuiltInComponentFrame(name, source, ownerFn) {
          {
            if (prefix === void 0) {
              try {
                throw Error();
              } catch (x) {
                var match = x.stack.trim().match(/\n( *(at )?)/);
                prefix = match && match[1] || "";
              }
            }
            return "\n" + prefix + name;
          }
        }
        var reentry = false;
        var componentFrameCache;
        {
          var PossiblyWeakMap = typeof WeakMap === "function" ? WeakMap : Map;
          componentFrameCache = new PossiblyWeakMap();
        }
        function describeNativeComponentFrame(fn, construct) {
          if (!fn || reentry) {
            return "";
          }
          {
            var frame = componentFrameCache.get(fn);
            if (frame !== void 0) {
              return frame;
            }
          }
          var control;
          reentry = true;
          var previousPrepareStackTrace = Error.prepareStackTrace;
          Error.prepareStackTrace = void 0;
          var previousDispatcher;
          {
            previousDispatcher = ReactCurrentDispatcher$1.current;
            ReactCurrentDispatcher$1.current = null;
            disableLogs();
          }
          try {
            if (construct) {
              var Fake = function() {
                throw Error();
              };
              Object.defineProperty(Fake.prototype, "props", {
                set: function() {
                  throw Error();
                }
              });
              if (typeof Reflect === "object" && Reflect.construct) {
                try {
                  Reflect.construct(Fake, []);
                } catch (x) {
                  control = x;
                }
                Reflect.construct(fn, [], Fake);
              } else {
                try {
                  Fake.call();
                } catch (x) {
                  control = x;
                }
                fn.call(Fake.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (x) {
                control = x;
              }
              fn();
            }
          } catch (sample) {
            if (sample && control && typeof sample.stack === "string") {
              var sampleLines = sample.stack.split("\n");
              var controlLines = control.stack.split("\n");
              var s = sampleLines.length - 1;
              var c = controlLines.length - 1;
              while (s >= 1 && c >= 0 && sampleLines[s] !== controlLines[c]) {
                c--;
              }
              for (; s >= 1 && c >= 0; s--, c--) {
                if (sampleLines[s] !== controlLines[c]) {
                  if (s !== 1 || c !== 1) {
                    do {
                      s--;
                      c--;
                      if (c < 0 || sampleLines[s] !== controlLines[c]) {
                        var _frame = "\n" + sampleLines[s].replace(" at new ", " at ");
                        if (fn.displayName && _frame.includes("<anonymous>")) {
                          _frame = _frame.replace("<anonymous>", fn.displayName);
                        }
                        {
                          if (typeof fn === "function") {
                            componentFrameCache.set(fn, _frame);
                          }
                        }
                        return _frame;
                      }
                    } while (s >= 1 && c >= 0);
                  }
                  break;
                }
              }
            }
          } finally {
            reentry = false;
            {
              ReactCurrentDispatcher$1.current = previousDispatcher;
              reenableLogs();
            }
            Error.prepareStackTrace = previousPrepareStackTrace;
          }
          var name = fn ? fn.displayName || fn.name : "";
          var syntheticFrame = name ? describeBuiltInComponentFrame(name) : "";
          {
            if (typeof fn === "function") {
              componentFrameCache.set(fn, syntheticFrame);
            }
          }
          return syntheticFrame;
        }
        function describeFunctionComponentFrame(fn, source, ownerFn) {
          {
            return describeNativeComponentFrame(fn, false);
          }
        }
        function shouldConstruct(Component2) {
          var prototype = Component2.prototype;
          return !!(prototype && prototype.isReactComponent);
        }
        function describeUnknownElementTypeFrameInDEV(type, source, ownerFn) {
          if (type == null) {
            return "";
          }
          if (typeof type === "function") {
            {
              return describeNativeComponentFrame(type, shouldConstruct(type));
            }
          }
          if (typeof type === "string") {
            return describeBuiltInComponentFrame(type);
          }
          switch (type) {
            case REACT_SUSPENSE_TYPE:
              return describeBuiltInComponentFrame("Suspense");
            case REACT_SUSPENSE_LIST_TYPE:
              return describeBuiltInComponentFrame("SuspenseList");
          }
          if (typeof type === "object") {
            switch (type.$$typeof) {
              case REACT_FORWARD_REF_TYPE:
                return describeFunctionComponentFrame(type.render);
              case REACT_MEMO_TYPE:
                return describeUnknownElementTypeFrameInDEV(type.type, source, ownerFn);
              case REACT_LAZY_TYPE: {
                var lazyComponent = type;
                var payload = lazyComponent._payload;
                var init = lazyComponent._init;
                try {
                  return describeUnknownElementTypeFrameInDEV(init(payload), source, ownerFn);
                } catch (x) {
                }
              }
            }
          }
          return "";
        }
        var loggedTypeFailures = {};
        var ReactDebugCurrentFrame$1 = ReactSharedInternals.ReactDebugCurrentFrame;
        function setCurrentlyValidatingElement(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              ReactDebugCurrentFrame$1.setExtraStackFrame(stack);
            } else {
              ReactDebugCurrentFrame$1.setExtraStackFrame(null);
            }
          }
        }
        function checkPropTypes(typeSpecs, values, location, componentName, element) {
          {
            var has = Function.call.bind(hasOwnProperty);
            for (var typeSpecName in typeSpecs) {
              if (has(typeSpecs, typeSpecName)) {
                var error$1 = void 0;
                try {
                  if (typeof typeSpecs[typeSpecName] !== "function") {
                    var err = Error((componentName || "React class") + ": " + location + " type `" + typeSpecName + "` is invalid; it must be a function, usually from the `prop-types` package, but received `" + typeof typeSpecs[typeSpecName] + "`.This often happens because of typos such as `PropTypes.function` instead of `PropTypes.func`.");
                    err.name = "Invariant Violation";
                    throw err;
                  }
                  error$1 = typeSpecs[typeSpecName](values, typeSpecName, componentName, location, null, "SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED");
                } catch (ex) {
                  error$1 = ex;
                }
                if (error$1 && !(error$1 instanceof Error)) {
                  setCurrentlyValidatingElement(element);
                  error("%s: type specification of %s `%s` is invalid; the type checker function must return `null` or an `Error` but returned a %s. You may have forgotten to pass an argument to the type checker creator (arrayOf, instanceOf, objectOf, oneOf, oneOfType, and shape all require an argument).", componentName || "React class", location, typeSpecName, typeof error$1);
                  setCurrentlyValidatingElement(null);
                }
                if (error$1 instanceof Error && !(error$1.message in loggedTypeFailures)) {
                  loggedTypeFailures[error$1.message] = true;
                  setCurrentlyValidatingElement(element);
                  error("Failed %s type: %s", location, error$1.message);
                  setCurrentlyValidatingElement(null);
                }
              }
            }
          }
        }
        function setCurrentlyValidatingElement$1(element) {
          {
            if (element) {
              var owner = element._owner;
              var stack = describeUnknownElementTypeFrameInDEV(element.type, element._source, owner ? owner.type : null);
              setExtraStackFrame(stack);
            } else {
              setExtraStackFrame(null);
            }
          }
        }
        var propTypesMisspellWarningShown;
        {
          propTypesMisspellWarningShown = false;
        }
        function getDeclarationErrorAddendum() {
          if (ReactCurrentOwner.current) {
            var name = getComponentNameFromType(ReactCurrentOwner.current.type);
            if (name) {
              return "\n\nCheck the render method of `" + name + "`.";
            }
          }
          return "";
        }
        function getSourceInfoErrorAddendum(source) {
          if (source !== void 0) {
            var fileName = source.fileName.replace(/^.*[\\\/]/, "");
            var lineNumber = source.lineNumber;
            return "\n\nCheck your code at " + fileName + ":" + lineNumber + ".";
          }
          return "";
        }
        function getSourceInfoErrorAddendumForProps(elementProps) {
          if (elementProps !== null && elementProps !== void 0) {
            return getSourceInfoErrorAddendum(elementProps.__source);
          }
          return "";
        }
        var ownerHasKeyUseWarning = {};
        function getCurrentComponentErrorInfo(parentType) {
          var info = getDeclarationErrorAddendum();
          if (!info) {
            var parentName = typeof parentType === "string" ? parentType : parentType.displayName || parentType.name;
            if (parentName) {
              info = "\n\nCheck the top-level render call using <" + parentName + ">.";
            }
          }
          return info;
        }
        function validateExplicitKey(element, parentType) {
          if (!element._store || element._store.validated || element.key != null) {
            return;
          }
          element._store.validated = true;
          var currentComponentErrorInfo = getCurrentComponentErrorInfo(parentType);
          if (ownerHasKeyUseWarning[currentComponentErrorInfo]) {
            return;
          }
          ownerHasKeyUseWarning[currentComponentErrorInfo] = true;
          var childOwner = "";
          if (element && element._owner && element._owner !== ReactCurrentOwner.current) {
            childOwner = " It was passed a child from " + getComponentNameFromType(element._owner.type) + ".";
          }
          {
            setCurrentlyValidatingElement$1(element);
            error('Each child in a list should have a unique "key" prop.%s%s See https://reactjs.org/link/warning-keys for more information.', currentComponentErrorInfo, childOwner);
            setCurrentlyValidatingElement$1(null);
          }
        }
        function validateChildKeys(node, parentType) {
          if (typeof node !== "object") {
            return;
          }
          if (isArray(node)) {
            for (var i = 0; i < node.length; i++) {
              var child = node[i];
              if (isValidElement(child)) {
                validateExplicitKey(child, parentType);
              }
            }
          } else if (isValidElement(node)) {
            if (node._store) {
              node._store.validated = true;
            }
          } else if (node) {
            var iteratorFn = getIteratorFn(node);
            if (typeof iteratorFn === "function") {
              if (iteratorFn !== node.entries) {
                var iterator = iteratorFn.call(node);
                var step;
                while (!(step = iterator.next()).done) {
                  if (isValidElement(step.value)) {
                    validateExplicitKey(step.value, parentType);
                  }
                }
              }
            }
          }
        }
        function validatePropTypes(element) {
          {
            var type = element.type;
            if (type === null || type === void 0 || typeof type === "string") {
              return;
            }
            var propTypes;
            if (typeof type === "function") {
              propTypes = type.propTypes;
            } else if (typeof type === "object" && (type.$$typeof === REACT_FORWARD_REF_TYPE || // Note: Memo only checks outer props here.
            // Inner props are checked in the reconciler.
            type.$$typeof === REACT_MEMO_TYPE)) {
              propTypes = type.propTypes;
            } else {
              return;
            }
            if (propTypes) {
              var name = getComponentNameFromType(type);
              checkPropTypes(propTypes, element.props, "prop", name, element);
            } else if (type.PropTypes !== void 0 && !propTypesMisspellWarningShown) {
              propTypesMisspellWarningShown = true;
              var _name = getComponentNameFromType(type);
              error("Component %s declared `PropTypes` instead of `propTypes`. Did you misspell the property assignment?", _name || "Unknown");
            }
            if (typeof type.getDefaultProps === "function" && !type.getDefaultProps.isReactClassApproved) {
              error("getDefaultProps is only used on classic React.createClass definitions. Use a static property named `defaultProps` instead.");
            }
          }
        }
        function validateFragmentProps(fragment) {
          {
            var keys = Object.keys(fragment.props);
            for (var i = 0; i < keys.length; i++) {
              var key = keys[i];
              if (key !== "children" && key !== "key") {
                setCurrentlyValidatingElement$1(fragment);
                error("Invalid prop `%s` supplied to `React.Fragment`. React.Fragment can only have `key` and `children` props.", key);
                setCurrentlyValidatingElement$1(null);
                break;
              }
            }
            if (fragment.ref !== null) {
              setCurrentlyValidatingElement$1(fragment);
              error("Invalid attribute `ref` supplied to `React.Fragment`.");
              setCurrentlyValidatingElement$1(null);
            }
          }
        }
        function createElementWithValidation(type, props, children) {
          var validType = isValidElementType(type);
          if (!validType) {
            var info = "";
            if (type === void 0 || typeof type === "object" && type !== null && Object.keys(type).length === 0) {
              info += " You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.";
            }
            var sourceInfo = getSourceInfoErrorAddendumForProps(props);
            if (sourceInfo) {
              info += sourceInfo;
            } else {
              info += getDeclarationErrorAddendum();
            }
            var typeString;
            if (type === null) {
              typeString = "null";
            } else if (isArray(type)) {
              typeString = "array";
            } else if (type !== void 0 && type.$$typeof === REACT_ELEMENT_TYPE) {
              typeString = "<" + (getComponentNameFromType(type.type) || "Unknown") + " />";
              info = " Did you accidentally export a JSX literal instead of a component?";
            } else {
              typeString = typeof type;
            }
            {
              error("React.createElement: type is invalid -- expected a string (for built-in components) or a class/function (for composite components) but got: %s.%s", typeString, info);
            }
          }
          var element = createElement.apply(this, arguments);
          if (element == null) {
            return element;
          }
          if (validType) {
            for (var i = 2; i < arguments.length; i++) {
              validateChildKeys(arguments[i], type);
            }
          }
          if (type === REACT_FRAGMENT_TYPE) {
            validateFragmentProps(element);
          } else {
            validatePropTypes(element);
          }
          return element;
        }
        var didWarnAboutDeprecatedCreateFactory = false;
        function createFactoryWithValidation(type) {
          var validatedFactory = createElementWithValidation.bind(null, type);
          validatedFactory.type = type;
          {
            if (!didWarnAboutDeprecatedCreateFactory) {
              didWarnAboutDeprecatedCreateFactory = true;
              warn("React.createFactory() is deprecated and will be removed in a future major release. Consider using JSX or use React.createElement() directly instead.");
            }
            Object.defineProperty(validatedFactory, "type", {
              enumerable: false,
              get: function() {
                warn("Factory.type is deprecated. Access the class directly before passing it to createFactory.");
                Object.defineProperty(this, "type", {
                  value: type
                });
                return type;
              }
            });
          }
          return validatedFactory;
        }
        function cloneElementWithValidation(element, props, children) {
          var newElement = cloneElement.apply(this, arguments);
          for (var i = 2; i < arguments.length; i++) {
            validateChildKeys(arguments[i], newElement.type);
          }
          validatePropTypes(newElement);
          return newElement;
        }
        function startTransition(scope, options) {
          var prevTransition = ReactCurrentBatchConfig.transition;
          ReactCurrentBatchConfig.transition = {};
          var currentTransition = ReactCurrentBatchConfig.transition;
          {
            ReactCurrentBatchConfig.transition._updatedFibers = /* @__PURE__ */ new Set();
          }
          try {
            scope();
          } finally {
            ReactCurrentBatchConfig.transition = prevTransition;
            {
              if (prevTransition === null && currentTransition._updatedFibers) {
                var updatedFibersCount = currentTransition._updatedFibers.size;
                if (updatedFibersCount > 10) {
                  warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.");
                }
                currentTransition._updatedFibers.clear();
              }
            }
          }
        }
        var didWarnAboutMessageChannel = false;
        var enqueueTaskImpl = null;
        function enqueueTask(task) {
          if (enqueueTaskImpl === null) {
            try {
              var requireString = ("require" + Math.random()).slice(0, 7);
              var nodeRequire = module && module[requireString];
              enqueueTaskImpl = nodeRequire.call(module, "timers").setImmediate;
            } catch (_err) {
              enqueueTaskImpl = function(callback) {
                {
                  if (didWarnAboutMessageChannel === false) {
                    didWarnAboutMessageChannel = true;
                    if (typeof MessageChannel === "undefined") {
                      error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning.");
                    }
                  }
                }
                var channel = new MessageChannel();
                channel.port1.onmessage = callback;
                channel.port2.postMessage(void 0);
              };
            }
          }
          return enqueueTaskImpl(task);
        }
        var actScopeDepth = 0;
        var didWarnNoAwaitAct = false;
        function act(callback) {
          {
            var prevActScopeDepth = actScopeDepth;
            actScopeDepth++;
            if (ReactCurrentActQueue.current === null) {
              ReactCurrentActQueue.current = [];
            }
            var prevIsBatchingLegacy = ReactCurrentActQueue.isBatchingLegacy;
            var result;
            try {
              ReactCurrentActQueue.isBatchingLegacy = true;
              result = callback();
              if (!prevIsBatchingLegacy && ReactCurrentActQueue.didScheduleLegacyUpdate) {
                var queue = ReactCurrentActQueue.current;
                if (queue !== null) {
                  ReactCurrentActQueue.didScheduleLegacyUpdate = false;
                  flushActQueue(queue);
                }
              }
            } catch (error2) {
              popActScope(prevActScopeDepth);
              throw error2;
            } finally {
              ReactCurrentActQueue.isBatchingLegacy = prevIsBatchingLegacy;
            }
            if (result !== null && typeof result === "object" && typeof result.then === "function") {
              var thenableResult = result;
              var wasAwaited = false;
              var thenable = {
                then: function(resolve, reject) {
                  wasAwaited = true;
                  thenableResult.then(function(returnValue2) {
                    popActScope(prevActScopeDepth);
                    if (actScopeDepth === 0) {
                      recursivelyFlushAsyncActWork(returnValue2, resolve, reject);
                    } else {
                      resolve(returnValue2);
                    }
                  }, function(error2) {
                    popActScope(prevActScopeDepth);
                    reject(error2);
                  });
                }
              };
              {
                if (!didWarnNoAwaitAct && typeof Promise !== "undefined") {
                  Promise.resolve().then(function() {
                  }).then(function() {
                    if (!wasAwaited) {
                      didWarnNoAwaitAct = true;
                      error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);");
                    }
                  });
                }
              }
              return thenable;
            } else {
              var returnValue = result;
              popActScope(prevActScopeDepth);
              if (actScopeDepth === 0) {
                var _queue = ReactCurrentActQueue.current;
                if (_queue !== null) {
                  flushActQueue(_queue);
                  ReactCurrentActQueue.current = null;
                }
                var _thenable = {
                  then: function(resolve, reject) {
                    if (ReactCurrentActQueue.current === null) {
                      ReactCurrentActQueue.current = [];
                      recursivelyFlushAsyncActWork(returnValue, resolve, reject);
                    } else {
                      resolve(returnValue);
                    }
                  }
                };
                return _thenable;
              } else {
                var _thenable2 = {
                  then: function(resolve, reject) {
                    resolve(returnValue);
                  }
                };
                return _thenable2;
              }
            }
          }
        }
        function popActScope(prevActScopeDepth) {
          {
            if (prevActScopeDepth !== actScopeDepth - 1) {
              error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ");
            }
            actScopeDepth = prevActScopeDepth;
          }
        }
        function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
          {
            var queue = ReactCurrentActQueue.current;
            if (queue !== null) {
              try {
                flushActQueue(queue);
                enqueueTask(function() {
                  if (queue.length === 0) {
                    ReactCurrentActQueue.current = null;
                    resolve(returnValue);
                  } else {
                    recursivelyFlushAsyncActWork(returnValue, resolve, reject);
                  }
                });
              } catch (error2) {
                reject(error2);
              }
            } else {
              resolve(returnValue);
            }
          }
        }
        var isFlushing = false;
        function flushActQueue(queue) {
          {
            if (!isFlushing) {
              isFlushing = true;
              var i = 0;
              try {
                for (; i < queue.length; i++) {
                  var callback = queue[i];
                  do {
                    callback = callback(true);
                  } while (callback !== null);
                }
                queue.length = 0;
              } catch (error2) {
                queue = queue.slice(i + 1);
                throw error2;
              } finally {
                isFlushing = false;
              }
            }
          }
        }
        var createElement$1 = createElementWithValidation;
        var cloneElement$1 = cloneElementWithValidation;
        var createFactory = createFactoryWithValidation;
        var Children = {
          map: mapChildren,
          forEach: forEachChildren,
          count: countChildren,
          toArray,
          only: onlyChild
        };
        exports.Children = Children;
        exports.Component = Component;
        exports.Fragment = REACT_FRAGMENT_TYPE;
        exports.Profiler = REACT_PROFILER_TYPE;
        exports.PureComponent = PureComponent;
        exports.StrictMode = REACT_STRICT_MODE_TYPE;
        exports.Suspense = REACT_SUSPENSE_TYPE;
        exports.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = ReactSharedInternals;
        exports.act = act;
        exports.cloneElement = cloneElement$1;
        exports.createContext = createContext;
        exports.createElement = createElement$1;
        exports.createFactory = createFactory;
        exports.createRef = createRef;
        exports.forwardRef = forwardRef;
        exports.isValidElement = isValidElement;
        exports.lazy = lazy;
        exports.memo = memo;
        exports.startTransition = startTransition;
        exports.unstable_act = act;
        exports.useCallback = useCallback2;
        exports.useContext = useContext;
        exports.useDebugValue = useDebugValue;
        exports.useDeferredValue = useDeferredValue;
        exports.useEffect = useEffect2;
        exports.useId = useId;
        exports.useImperativeHandle = useImperativeHandle;
        exports.useInsertionEffect = useInsertionEffect;
        exports.useLayoutEffect = useLayoutEffect2;
        exports.useMemo = useMemo;
        exports.useReducer = useReducer;
        exports.useRef = useRef;
        exports.useState = useState2;
        exports.useSyncExternalStore = useSyncExternalStore;
        exports.useTransition = useTransition;
        exports.version = ReactVersion;
        if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ !== "undefined" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop === "function") {
          __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(new Error());
        }
      })();
    }
  }
});

// Vdart-comp/desktop/node_modules/react/index.js
var require_react = __commonJS({
  "Vdart-comp/desktop/node_modules/react/index.js"(exports, module) {
    "use strict";
    if (false) {
      module.exports = null;
    } else {
      module.exports = require_react_development();
    }
  }
});

// Vdart-comp/desktop/src/services/companionPhysicsEngine.ts
var DEFAULT_PHYSICS_CONFIG = {
  walkSpeed: 110,
  runSpeed: 260,
  jumpHeight: 130,
  gravity: 1650,
  acceleration: 920,
  deceleration: 1080,
  windowInteractionEnabled: true
};
var CompanionPhysicsEngine = class {
  x = 24;
  y = 650;
  vx = 0;
  vy = 0;
  targetVx = 0;
  moveSpeedMode = "none";
  continuousPatrol = false;
  autoJumpObstacles = false;
  state = "IDLE";
  facingDirection = 1;
  onGround = true;
  standingPlatform = null;
  dropThroughPlatformHwnd = null;
  dropThroughTimer = 0;
  landingTimer = 0;
  verticalManualDir = 0;
  verticalCruiseActive = false;
  config = { ...DEFAULT_PHYSICS_CONFIG };
  companionWidth = 160;
  companionHeight = 230;
  callbacks = /* @__PURE__ */ new Set();
  setConfig(patch) {
    this.config = { ...this.config, ...patch };
  }
  getConfig() {
    return { ...this.config };
  }
  setCompanionSize(width, height) {
    this.companionWidth = Math.max(80, width);
    this.companionHeight = Math.max(100, height);
  }
  getCompanionSize() {
    return { width: this.companionWidth, height: this.companionHeight };
  }
  onEvent(cb) {
    this.callbacks.add(cb);
    return () => {
      this.callbacks.delete(cb);
    };
  }
  emit(type, platform) {
    const snapshot = this.getSnapshot();
    this.callbacks.forEach((cb) => cb({ type, snapshot, platform }));
  }
  setPosition(x, y, resetVelocity = false) {
    this.x = x;
    this.y = y;
    if (resetVelocity) {
      this.vx = 0;
      this.vy = 0;
      this.targetVx = 0;
      this.standingPlatform = null;
    }
  }
  setExpressiveState(state) {
    this.targetVx = 0;
    this.moveSpeedMode = "none";
    this.continuousPatrol = false;
    this.verticalManualDir = 0;
    this.verticalCruiseActive = false;
    this.state = state;
  }
  getSnapshot() {
    return {
      x: this.x,
      y: this.y,
      vx: this.vx,
      vy: this.vy,
      state: this.state,
      facingDirection: this.facingDirection,
      onGround: this.onGround,
      standingPlatformHwnd: this.standingPlatform?.hwnd ?? null,
      standingPlatformTitle: this.standingPlatform?.title ?? null
    };
  }
  walk(direction, patrol = false) {
    this.facingDirection = direction;
    this.moveSpeedMode = "walk";
    this.targetVx = direction * this.config.walkSpeed;
    this.continuousPatrol = patrol;
    this.autoJumpObstacles = patrol;
    this.verticalManualDir = 0;
    this.verticalCruiseActive = false;
    if (this.onGround) {
      this.state = "WALKING";
    }
  }
  run(direction, patrol = false) {
    this.facingDirection = direction;
    this.moveSpeedMode = "run";
    this.targetVx = direction * this.config.runSpeed;
    this.continuousPatrol = patrol;
    this.autoJumpObstacles = patrol;
    this.verticalManualDir = 0;
    this.verticalCruiseActive = false;
    if (this.onGround) {
      this.state = "RUNNING";
    }
  }
  jump(horizontalDir = 0, runSpeed = false) {
    if (!this.onGround && this.state === "JUMPING" && this.vy < 0) {
      return false;
    }
    const impulse = Math.sqrt(2 * this.config.gravity * this.config.jumpHeight);
    this.vy = -impulse;
    this.onGround = false;
    this.standingPlatform = null;
    this.state = "JUMPING";
    if (horizontalDir !== 0) {
      this.facingDirection = horizontalDir;
      const spd = runSpeed ? this.config.runSpeed : this.config.walkSpeed * 1.45;
      this.vx = horizontalDir * spd;
      this.targetVx = horizontalDir * spd;
      this.moveSpeedMode = runSpeed ? "run" : "walk";
    }
    this.emit("jumped");
    return true;
  }
  moveVertical(dir) {
    if (dir > 0 && this.standingPlatform) {
      this.dropThroughPlatformHwnd = this.standingPlatform.hwnd;
      this.dropThroughTimer = 0.35;
      this.standingPlatform = null;
      this.onGround = false;
      this.vy = 120;
      this.state = "FALLING";
      this.emit("platform_exited");
      return;
    }
    this.verticalManualDir = dir;
    this.verticalCruiseActive = true;
    this.targetVx = 0;
    this.continuousPatrol = false;
    this.onGround = false;
    this.standingPlatform = null;
    this.vy = dir * this.config.walkSpeed * 0.95;
    this.state = "WALKING";
  }
  stopSmooth() {
    this.targetVx = 0;
    this.moveSpeedMode = "none";
    this.continuousPatrol = false;
    this.autoJumpObstacles = false;
    this.verticalManualDir = 0;
    this.verticalCruiseActive = false;
    if (this.onGround && Math.abs(this.vx) < 8) {
      this.vx = 0;
      this.state = "IDLE";
    }
  }
  stopImmediate() {
    this.vx = 0;
    this.vy = 0;
    this.targetVx = 0;
    this.moveSpeedMode = "none";
    this.continuousPatrol = false;
    this.autoJumpObstacles = false;
    this.verticalManualDir = 0;
    this.verticalCruiseActive = false;
    this.state = this.onGround ? "IDLE" : "FALLING";
  }
  /**
   * Advances physics by `dt` seconds (clamped for frame-rate independence).
   */
  step(rawDt, bounds, platformManager) {
    const dt = Math.min(Math.max(rawDt, 1e-3), 0.05);
    if (this.dropThroughTimer > 0) {
      this.dropThroughTimer = Math.max(0, this.dropThroughTimer - dt);
      if (this.dropThroughTimer === 0) {
        this.dropThroughPlatformHwnd = null;
      }
    }
    if (this.moveSpeedMode === "walk" && this.targetVx !== 0) {
      this.targetVx = this.facingDirection * this.config.walkSpeed;
    } else if (this.moveSpeedMode === "run" && this.targetVx !== 0) {
      this.targetVx = this.facingDirection * this.config.runSpeed;
    }
    if (Math.abs(this.targetVx - this.vx) > 0.5) {
      const rate = this.targetVx === 0 ? this.config.deceleration : this.config.acceleration;
      const stepV = rate * dt;
      if (Math.abs(this.targetVx - this.vx) <= stepV) {
        this.vx = this.targetVx;
      } else {
        this.vx += Math.sign(this.targetVx - this.vx) * stepV;
      }
    } else {
      this.vx = this.targetVx;
    }
    if (this.onGround && this.standingPlatform) {
      const updated = platformManager.getPlatformByHwnd(this.standingPlatform.hwnd);
      if (!updated) {
        this.standingPlatform = null;
        this.onGround = false;
        this.state = "FALLING";
        this.emit("platform_exited");
      } else {
        const delta = platformManager.getPlatformDelta(updated.hwnd);
        this.x += delta.dx;
        this.y += delta.dy;
        this.standingPlatform = updated;
      }
    }
    const prevFeetY = this.y + this.companionHeight;
    let nextX = this.x + this.vx * dt;
    let nextY = this.y;
    if (this.config.windowInteractionEnabled && this.autoJumpObstacles && this.onGround && Math.abs(this.vx) > 15) {
      const obstacle = platformManager.findObstacleAhead(
        nextX,
        prevFeetY,
        this.companionWidth,
        this.facingDirection,
        36,
        this.config.jumpHeight * 1.15
      );
      if (obstacle) {
        this.jump(this.facingDirection, this.moveSpeedMode === "run");
      }
    }
    if (this.verticalCruiseActive) {
      nextY = this.y + this.verticalManualDir * this.config.walkSpeed * 0.95 * dt;
      const minTop = bounds.y + 8;
      if (nextY <= minTop) {
        nextY = minTop;
        this.verticalManualDir = 1;
      } else if (nextY >= bounds.groundY) {
        nextY = bounds.groundY;
        this.verticalCruiseActive = false;
        this.verticalManualDir = 0;
        this.vy = 0;
        this.onGround = true;
        this.state = Math.abs(this.vx) > 8 ? this.moveSpeedMode === "run" ? "RUNNING" : "WALKING" : "IDLE";
      }
    } else if (!this.onGround) {
      this.vy += this.config.gravity * dt;
      nextY = this.y + this.vy * dt;
      if (this.vy > 0 && this.state === "JUMPING") {
        this.state = "FALLING";
      }
    } else if (this.standingPlatform) {
      const centerX2 = nextX + this.companionWidth / 2;
      const edgeAllowance = this.companionWidth * 0.25;
      if (centerX2 + edgeAllowance < this.standingPlatform.left || centerX2 - edgeAllowance > this.standingPlatform.right) {
        this.standingPlatform = null;
        this.onGround = false;
        this.vy = 0;
        this.state = "FALLING";
        this.emit("platform_exited");
      } else {
        nextY = this.standingPlatform.topY - this.companionHeight;
      }
    }
    const minX = bounds.x + 8;
    const maxX = Math.max(minX, bounds.x + bounds.width - this.companionWidth - 8);
    if (nextX <= minX) {
      nextX = minX;
      if (this.vx < 0) {
        if (this.continuousPatrol) {
          this.facingDirection = 1;
          const speed = this.moveSpeedMode === "run" ? this.config.runSpeed : this.config.walkSpeed;
          this.vx = speed;
          this.targetVx = speed;
          this.emit("bounced");
        } else {
          this.vx = 0;
          this.targetVx = 0;
          this.moveSpeedMode = "none";
        }
      }
    } else if (nextX >= maxX) {
      nextX = maxX;
      if (this.vx > 0) {
        if (this.continuousPatrol) {
          this.facingDirection = -1;
          const speed = this.moveSpeedMode === "run" ? this.config.runSpeed : this.config.walkSpeed;
          this.vx = -speed;
          this.targetVx = -speed;
          this.emit("bounced");
        } else {
          this.vx = 0;
          this.targetVx = 0;
          this.moveSpeedMode = "none";
        }
      }
    }
    const minY = bounds.y + 8;
    if (nextY < minY) {
      nextY = minY;
      if (this.vy < 0) this.vy = 0;
    }
    const nextFeetY = nextY + this.companionHeight;
    const centerX = nextX + this.companionWidth / 2;
    if (!this.onGround && !this.verticalCruiseActive && this.vy >= 0) {
      if (this.config.windowInteractionEnabled) {
        const landedPlat = platformManager.findLandingPlatform(
          prevFeetY,
          nextFeetY,
          centerX,
          this.companionWidth / 2,
          this.dropThroughPlatformHwnd
        );
        if (landedPlat) {
          nextY = landedPlat.topY - this.companionHeight;
          this.vy = 0;
          this.onGround = true;
          this.standingPlatform = landedPlat;
          this.landingTimer = 0.16;
          this.state = "LANDING";
          if (!this.continuousPatrol && this.moveSpeedMode === "walk" && this.targetVx !== 0) {
            this.targetVx = 0;
            this.moveSpeedMode = "none";
          }
          this.emit("platform_entered", landedPlat);
          this.emit("landed", landedPlat);
        }
      }
      if (!this.onGround && nextY >= bounds.groundY) {
        nextY = bounds.groundY;
        this.vy = 0;
        this.onGround = true;
        this.standingPlatform = null;
        this.landingTimer = 0.16;
        this.state = "LANDING";
        if (!this.continuousPatrol && this.moveSpeedMode !== "run") {
          if (Math.abs(this.targetVx) > 0 && Math.abs(this.vx) > 0 && this.moveSpeedMode === "walk") {
            this.targetVx = 0;
            this.moveSpeedMode = "none";
          }
        }
        this.emit("landed", null);
      }
    }
    this.x = nextX;
    this.y = nextY;
    if (this.onGround) {
      if (this.landingTimer > 0) {
        this.landingTimer = Math.max(0, this.landingTimer - dt);
        if (this.landingTimer === 0) {
          this.syncGroundMovementState();
        }
      } else if (this.state !== "DANCING" && this.state !== "TALKING" && this.state !== "INTERACTING") {
        this.syncGroundMovementState();
      }
    }
    return this.getSnapshot();
  }
  syncGroundMovementState() {
    const absVx = Math.abs(this.vx);
    if (absVx > 8) {
      this.state = this.moveSpeedMode === "run" || absVx > this.config.walkSpeed * 1.45 ? "RUNNING" : "WALKING";
    } else if (this.targetVx === 0) {
      this.vx = 0;
      this.state = "IDLE";
    }
  }
};
var companionPhysicsEngine = new CompanionPhysicsEngine();

// Vdart-comp/desktop/src/services/windowPlatformManager.ts
var WindowPlatformManager = class {
  prevPlatforms = /* @__PURE__ */ new Map();
  currentPlatforms = [];
  /**
   * Filters OS windows to usable non-minimized platforms inside desktop bounds.
   * Excludes nearly fullscreen maximized windows when their titlebar sits near the very top edge
   * (less than 90px clearance), because the companion wouldn't have headroom to stand on top.
   */
  buildPlatforms(windows, bounds, companionWidth, companionHeight) {
    const minSurfaceWidth = Math.max(90, companionWidth * 0.65);
    const minHeadroom = bounds.y + Math.min(companionHeight * 0.55, 95);
    const maxPlatformY = bounds.groundY + companionHeight - 24;
    const platforms = [];
    for (const w of windows) {
      if (w.is_minimized) continue;
      if (w.width < minSurfaceWidth) continue;
      if (w.y < minHeadroom || w.y > maxPlatformY) continue;
      const clippedLeft = Math.max(bounds.x, w.x);
      const clippedRight = Math.min(bounds.x + bounds.width, w.x + w.width);
      if (clippedRight - clippedLeft < minSurfaceWidth) continue;
      platforms.push({
        hwnd: w.hwnd,
        title: w.title,
        left: w.x,
        right: w.x + w.width,
        topY: w.y,
        bottomY: w.y + w.height,
        width: w.width,
        height: w.height,
        isActive: w.is_active,
        zOrder: w.z_order
      });
    }
    platforms.sort((a, b) => a.zOrder - b.zOrder);
    return platforms;
  }
  updatePlatforms(windows, bounds, companionWidth, companionHeight) {
    const map = /* @__PURE__ */ new Map();
    for (const p of this.currentPlatforms) {
      map.set(p.hwnd, p);
    }
    this.prevPlatforms = map;
    this.currentPlatforms = this.buildPlatforms(windows, bounds, companionWidth, companionHeight);
    return this.currentPlatforms;
  }
  getPlatforms() {
    return this.currentPlatforms;
  }
  getPlatformByHwnd(hwnd) {
    if (hwnd === null) return null;
    return this.currentPlatforms.find((p) => p.hwnd === hwnd) ?? null;
  }
  /**
   * Computes (dx, dy) displacement since last update if the companion is standing on `hwnd`,
   * allowing smooth riding when the user moves an application window.
   */
  getPlatformDelta(hwnd) {
    if (hwnd === null) return { dx: 0, dy: 0 };
    const prev = this.prevPlatforms.get(hwnd);
    const curr = this.getPlatformByHwnd(hwnd);
    if (!prev || !curr) return { dx: 0, dy: 0 };
    return {
      dx: curr.left - prev.left,
      dy: curr.topY - prev.topY
    };
  }
  /**
   * Swept vertical landing check: returns the highest matching platform topY crossed while falling.
   */
  findLandingPlatform(prevFeetY, nextFeetY, companionCenterX, companionHalfWidth, ignoreHwnd = null) {
    if (nextFeetY < prevFeetY) return null;
    const footMargin = companionHalfWidth * 0.45;
    let best = null;
    for (const p of this.currentPlatforms) {
      if (ignoreHwnd !== null && p.hwnd === ignoreHwnd) continue;
      if (companionCenterX + footMargin < p.left || companionCenterX - footMargin > p.right) {
        continue;
      }
      if (prevFeetY <= p.topY + 8 && nextFeetY >= p.topY) {
        if (!best || p.topY < best.topY) {
          best = p;
        }
      }
    }
    return best;
  }
  /**
   * Checks if companion is walking toward an upcoming window side boundary and can jump onto/over it.
   */
  findObstacleAhead(companionX, companionFeetY, companionWidth, direction, lookaheadPx = 42, maxJumpReachPx = 180) {
    const frontEdgeX = direction > 0 ? companionX + companionWidth : companionX;
    for (const p of this.currentPlatforms) {
      const riseNeeded = companionFeetY - p.topY;
      if (riseNeeded <= 14 || riseNeeded > maxJumpReachPx) continue;
      if (companionFeetY < p.topY || companionFeetY - 120 > p.bottomY) continue;
      if (direction > 0) {
        const dist = p.left - frontEdgeX;
        if (dist >= -12 && dist <= lookaheadPx) return p;
      } else {
        const dist = frontEdgeX - p.right;
        if (dist >= -12 && dist <= lookaheadPx) return p;
      }
    }
    return null;
  }
  /**
   * Picks a reachable window platform nearby for autonomous window exploration.
   */
  findNearbyTargetPlatform(companionCenterX, companionFeetY, currentHwnd, maxJumpHeight) {
    const candidates = this.currentPlatforms.filter((p) => {
      if (p.hwnd === currentHwnd) return false;
      const verticalNeed = companionFeetY - p.topY;
      if (verticalNeed > maxJumpHeight * 1.15) return false;
      const pCenter = (p.left + p.right) / 2;
      return Math.abs(pCenter - companionCenterX) < 620;
    });
    if (candidates.length === 0) return null;
    candidates.sort(
      (a, b) => Math.abs((a.left + a.right) / 2 - companionCenterX) - Math.abs((b.left + b.right) / 2 - companionCenterX)
    );
    return candidates[0];
  }
};
var windowPlatformManager = new WindowPlatformManager();

// Vdart-comp/desktop/src/services/desktopBridge.ts
function isElectronApp() {
  return typeof window !== "undefined" && Boolean(window.vcampDesktop?.isElectron);
}
function isDesktopApp() {
  return isElectronApp();
}
function getBundledBackendUrl() {
  if (typeof window === "undefined") return null;
  try {
    const url = window.vcampDesktop?.getBackendUrl?.();
    return url ? url.replace(/\/+$/, "") : null;
  } catch {
    return null;
  }
}
async function invokeDesktopCommand(command, args, fallback) {
  if (isElectronApp()) {
    try {
      return await window.vcampDesktop.invoke(command, args);
    } catch (err) {
      if (fallback !== void 0) return fallback;
      throw err;
    }
  }
  return fallback;
}
async function saveSecureSecret(key, value) {
  if (!isElectronApp()) return false;
  return invokeDesktopCommand("save_secure_item", { key, value: value ?? "" }, false);
}
async function loadSecureSecret(key) {
  if (!isElectronApp()) return null;
  return invokeDesktopCommand("load_secure_item", { key }, null);
}
async function deleteSecureSecret(key) {
  if (!isElectronApp()) return false;
  return invokeDesktopCommand("delete_secure_item", { key }, false);
}

// Vdart-comp/desktop/src/services/desktopWindowDetector.ts
async function defaultNativeFetcher() {
  if (!isDesktopApp()) return [];
  try {
    const result = await invokeDesktopCommand("get_desktop_windows", void 0, []);
    return Array.isArray(result) ? result : [];
  } catch {
    return [];
  }
}
var DesktopWindowDetector = class {
  pollTimer = null;
  isPolling = false;
  inFlight = false;
  windows = [];
  prevMap = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Set();
  fetcher;
  intervalMs;
  constructor(fetcher = defaultNativeFetcher, intervalMs = 260) {
    this.fetcher = fetcher;
    this.intervalMs = intervalMs;
  }
  isSupported() {
    return isDesktopApp() || this.fetcher !== defaultNativeFetcher;
  }
  getWindows() {
    return this.windows;
  }
  subscribe(cb) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }
  emit(evt) {
    this.listeners.forEach((cb) => cb(evt));
  }
  async pollOnce() {
    if (this.inFlight) return this.windows;
    this.inFlight = true;
    try {
      const next = await this.fetcher();
      const valid = next.filter(
        (w) => !w.is_minimized && w.width >= 100 && w.height >= 60 && w.title.trim().length > 0
      );
      this.diffAndUpdate(valid);
      return this.windows;
    } finally {
      this.inFlight = false;
    }
  }
  diffAndUpdate(next) {
    const nextMap = /* @__PURE__ */ new Map();
    for (const w of next) {
      nextMap.set(w.hwnd, w);
    }
    let openedWin;
    let closedWin;
    let movedWin;
    for (const [hwnd, w] of nextMap) {
      const prev = this.prevMap.get(hwnd);
      if (!prev) {
        openedWin = w;
      } else if (Math.abs(prev.x - w.x) > 2 || Math.abs(prev.y - w.y) > 2 || Math.abs(prev.width - w.width) > 2) {
        movedWin = w;
      }
    }
    for (const [hwnd, prev] of this.prevMap) {
      if (!nextMap.has(hwnd)) {
        closedWin = prev;
      }
    }
    this.prevMap = nextMap;
    this.windows = next;
    if (openedWin) {
      this.emit({ type: "opened", windows: next, changedWindow: openedWin });
    } else if (closedWin) {
      this.emit({ type: "closed", windows: next, changedWindow: closedWin });
    } else if (movedWin) {
      this.emit({ type: "moved", windows: next, changedWindow: movedWin });
    } else {
      this.emit({ type: "updated", windows: next });
    }
  }
  start() {
    if (this.isPolling) return;
    this.isPolling = true;
    void this.pollOnce();
    this.pollTimer = setInterval(() => {
      void this.pollOnce();
    }, this.intervalMs);
  }
  stop() {
    this.isPolling = false;
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }
  clear() {
    this.stop();
    this.windows = [];
    this.prevMap.clear();
  }
};
var desktopWindowDetector = new DesktopWindowDetector();

// Vdart-comp/desktop/src/characters/animationMapping.ts
var CANONICAL_ANIMATION_STATES = [
  {
    state: "IDLE",
    label: "Idle",
    expectedAction: "idle",
    defaultMode: "loop",
    defaultPriority: 10,
    aliases: ["idle", "idle loop", "breathing", "stand", "rest"]
  },
  {
    state: "DANCE",
    label: "Dance (Groove)",
    expectedAction: "dance_groove",
    defaultMode: "loop",
    defaultPriority: 40,
    interactiveLoops: 2,
    minHoldSec: 4,
    aliases: ["dance groove", "dance victory", "dance", "groove", "dancing"]
  },
  {
    state: "JUMP",
    label: "Jump (Running)",
    expectedAction: "jump_running",
    defaultMode: "once",
    defaultPriority: 70,
    interactiveLoops: 4,
    minHoldSec: 3.5,
    aliases: ["jump running", "running jump", "jump full", "jump"]
  },
  {
    state: "KNOCKDOWN",
    label: "Knockdown",
    expectedAction: "knockdown",
    defaultMode: "once",
    defaultPriority: 95,
    minHoldSec: 3.8,
    aliases: ["knockdown", "knock down", "fall", "fall down"]
  },
  {
    state: "LAUGH",
    label: "Laugh",
    expectedAction: "laugh",
    defaultMode: "loop",
    defaultPriority: 45,
    interactiveLoops: 1,
    minHoldSec: 4.2,
    aliases: ["laugh", "laugh loop", "chuckle"]
  },
  {
    state: "LAUGH_HARD",
    label: "Laugh Hard",
    expectedAction: "laugh hard",
    defaultMode: "loop",
    defaultPriority: 48,
    interactiveLoops: 1,
    minHoldSec: 4.5,
    aliases: ["laugh hard", "laugh hard loop", "laugh_hard", "hard laugh", "belly laugh"]
  },
  {
    state: "PUNCH",
    label: "Punch",
    expectedAction: "punch",
    defaultMode: "once",
    defaultPriority: 80,
    interactiveLoops: 4,
    minHoldSec: 3.5,
    aliases: ["punch", "jab", "strike"]
  },
  {
    state: "PUSH",
    label: "Push",
    expectedAction: "push",
    defaultMode: "once",
    defaultPriority: 75,
    minHoldSec: 3.5,
    aliases: ["push", "shove"]
  },
  {
    state: "RUN",
    label: "Run",
    expectedAction: "run",
    defaultMode: "loop",
    defaultPriority: 25,
    interactiveLoops: 5,
    minHoldSec: 3.6,
    aliases: ["run", "run loop", "jog fwd leanl loop quaternius", "jog fwd leanl", "sprint", "jog"]
  },
  {
    state: "TALK",
    label: "Talk",
    expectedAction: "talk",
    defaultMode: "loop",
    defaultPriority: 55,
    aliases: ["talk", "talk loop", "speak", "speaking"]
  },
  {
    state: "TALK_GESTURE",
    label: "Talk (Gestures)",
    expectedAction: "talk_gesture",
    defaultMode: "loop",
    defaultPriority: 58,
    aliases: [
      "talk gesture",
      "talk gestures",
      "talk with gestures",
      "talk with gestures loop",
      "talk_gestures",
      "expressive talk"
    ]
  },
  {
    state: "WALK",
    label: "Walk",
    expectedAction: "walk",
    defaultMode: "loop",
    defaultPriority: 20,
    interactiveLoops: 3,
    minHoldSec: 3.3,
    aliases: ["walk", "walk loop", "walk loop quaternius", "walking", "wander"]
  },
  {
    state: "WAVE",
    label: "Wave",
    expectedAction: "wave",
    defaultMode: "loop",
    defaultPriority: 42,
    interactiveLoops: 2,
    minHoldSec: 3.4,
    aliases: ["wave", "wave loop", "greet", "hello"]
  }
];
var CANONICAL_STATE_META_MAP = CANONICAL_ANIMATION_STATES.reduce((acc, item) => {
  acc[item.state] = item;
  return acc;
}, {});
var UI_ACTION_TO_CANONICAL = {
  idle: "IDLE",
  dance: "DANCE",
  dance_groove: "DANCE",
  walk: "WALK",
  run: "RUN",
  jump: "JUMP",
  jump_running: "JUMP",
  wave: "WAVE",
  greet: "WAVE",
  talk: "TALK",
  speak: "TALK",
  talkgesture: "TALK_GESTURE",
  talk_gesture: "TALK_GESTURE",
  talk_gestures: "TALK_GESTURE",
  laugh: "LAUGH",
  laughhard: "LAUGH_HARD",
  laugh_hard: "LAUGH_HARD",
  punch: "PUNCH",
  push: "PUSH",
  knockdown: "KNOCKDOWN",
  listen: "LISTEN",
  think: "THINK"
};
function normalizeActionInput(action) {
  const cleaned = (action || "").trim();
  if (!cleaned) return "IDLE";
  const upper = cleaned.toUpperCase();
  if (upper in CANONICAL_STATE_META_MAP || upper === "LISTEN" || upper === "THINK") {
    return upper;
  }
  const key = cleaned.toLowerCase().replace(/[\s-]+/g, "_");
  if (key in UI_ACTION_TO_CANONICAL) {
    return UI_ACTION_TO_CANONICAL[key];
  }
  const compact = key.replace(/_/g, "");
  if (compact in UI_ACTION_TO_CANONICAL) {
    return UI_ACTION_TO_CANONICAL[compact];
  }
  return resolveClipToCanonicalState(cleaned) || "IDLE";
}
function getTransitionFadeDuration(fromState, toState) {
  if (fromState === toState) return 0.16;
  if (fromState === "KNOCKDOWN" && toState === "IDLE") return 0.42;
  if (toState === "PUNCH" || toState === "PUSH" || toState === "JUMP" || toState === "KNOCKDOWN") {
    return 0.14;
  }
  if (fromState === "PUNCH" || fromState === "PUSH" || fromState === "JUMP") {
    return 0.28;
  }
  if (fromState === "IDLE" && toState === "WALK" || fromState === "WALK" && toState === "IDLE") {
    return 0.24;
  }
  if (fromState === "WALK" && toState === "RUN" || fromState === "RUN" && toState === "WALK") {
    return 0.18;
  }
  if (fromState === "TALK" && toState === "TALK_GESTURE" || fromState === "TALK_GESTURE" && toState === "TALK") {
    return 0.22;
  }
  if (toState === "DANCE" || fromState === "DANCE") return 0.28;
  return 0.24;
}
function normalizeClipKey(raw) {
  return (raw || "").toLowerCase().replace(/\.glb$|\.gltf$/i, "").replace(/^[^@]+@/, "").replace(/[-_\s]*loop$/i, "").replace(/[()[\]{}]/g, " ").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}
function resolveClipToCanonicalState(clipName, hintState) {
  const normalized = normalizeClipKey(clipName);
  if (!normalized) {
    return hintState || null;
  }
  for (const meta of CANONICAL_ANIMATION_STATES) {
    if (normalizeClipKey(meta.state) === normalized || normalizeClipKey(meta.expectedAction) === normalized || meta.aliases.some((alias) => normalizeClipKey(alias) === normalized)) {
      return meta.state;
    }
  }
  const orderedBySpecificity = [...CANONICAL_ANIMATION_STATES].sort(
    (a, b) => b.expectedAction.length - a.expectedAction.length
  );
  for (const meta of orderedBySpecificity) {
    if (meta.aliases.some((alias) => normalized.includes(normalizeClipKey(alias)))) {
      return meta.state;
    }
  }
  return hintState || null;
}
function resolveBehaviorToState(logicalState, availableStates) {
  if (logicalState === "LISTEN") {
    return {
      targetState: "IDLE",
      isFallback: true,
      reason: "No dedicated LISTEN animation clip; using IDLE fallback"
    };
  }
  if (logicalState === "THINK") {
    return {
      targetState: "IDLE",
      isFallback: true,
      reason: "No dedicated THINK animation clip; using IDLE fallback"
    };
  }
  if (!availableStates || availableStates.has(logicalState)) {
    return {
      targetState: logicalState,
      isFallback: false,
      reason: "Exact canonical animation available"
    };
  }
  if (logicalState === "TALK_GESTURE") {
    if (availableStates.has("TALK")) {
      return { targetState: "TALK", isFallback: true, reason: "Fallback from TALK_GESTURE to TALK" };
    }
    if (availableStates.has("WAVE")) {
      return { targetState: "WAVE", isFallback: true, reason: "Fallback from TALK_GESTURE to WAVE" };
    }
  }
  if (logicalState === "TALK" && availableStates.has("WAVE")) {
    return { targetState: "WAVE", isFallback: true, reason: "Fallback from TALK to WAVE" };
  }
  if (logicalState === "LAUGH_HARD" && availableStates.has("LAUGH")) {
    return { targetState: "LAUGH", isFallback: true, reason: "Fallback from LAUGH_HARD to LAUGH" };
  }
  return {
    targetState: "IDLE",
    isFallback: true,
    reason: `Fallback from ${logicalState} to IDLE`
  };
}
function mapLegacyActionToCanonical(action) {
  switch (action) {
    case "walk":
    case "wander":
    case "follow_cursor":
    case "circle":
      return "WALK";
    case "run":
      return "RUN";
    case "play":
    case "jump":
      return "JUMP";
    case "greet":
    case "wave":
      return "WAVE";
    case "speak":
    case "talk":
      return "TALK";
    case "talk_gesture":
      return "TALK_GESTURE";
    case "listen":
    case "listening":
      return "LISTEN";
    case "think":
    case "thinking":
      return "THINK";
    case "dance":
      return "DANCE";
    case "laugh":
      return "LAUGH";
    case "laugh_hard":
      return "LAUGH_HARD";
    case "punch":
      return "PUNCH";
    case "push":
      return "PUSH";
    case "knockdown":
      return "KNOCKDOWN";
    default:
      return "IDLE";
  }
}

// Vdart-comp/desktop/src/services/animationController.ts
var AnimationController = class {
  priorities;
  availableStates = /* @__PURE__ */ new Set();
  descriptors = [];
  listeners = /* @__PURE__ */ new Set();
  eventListeners = /* @__PURE__ */ new Set();
  state;
  isMicActive = false;
  isAIProcessing = false;
  isTTSActive = false;
  responseSyncTimer = null;
  ttsGestureInterval = null;
  clearResponseTimers() {
    if (this.responseSyncTimer) {
      clearTimeout(this.responseSyncTimer);
      this.responseSyncTimer = null;
    }
    if (this.ttsGestureInterval) {
      clearInterval(this.ttsGestureInterval);
      this.ttsGestureInterval = null;
    }
  }
  constructor() {
    this.priorities = CANONICAL_ANIMATION_STATES.reduce((acc, meta) => {
      acc[meta.state] = meta.defaultPriority;
      return acc;
    }, {});
    this.state = {
      activeState: "IDLE",
      previousState: "IDLE",
      requestedLogicalState: "IDLE",
      isPlaying: true,
      isStudioPreview: false,
      source: "system",
      priority: this.priorities.IDLE,
      playbackSpeed: 1,
      fadeDuration: 0.24,
      duration: 0,
      loopOverride: "auto",
      nonce: 0,
      lastFallbackReason: null
    };
  }
  getState() {
    return { ...this.state };
  }
  getPriorities() {
    return { ...this.priorities };
  }
  setPriority(animState, priority) {
    this.priorities[animState] = Math.max(0, Math.min(100, priority));
  }
  setFadeDuration(seconds) {
    this.state = { ...this.state, fadeDuration: Math.max(0.05, Math.min(1, seconds)) };
    this.notify();
  }
  setPlaybackSpeed(speed) {
    const clamped = Math.max(0.25, Math.min(2.5, speed));
    if (clamped === this.state.playbackSpeed) return;
    this.state = { ...this.state, playbackSpeed: clamped };
    this.notify();
  }
  setDescriptors(descriptors) {
    this.descriptors = descriptors;
    this.availableStates = new Set(
      descriptors.filter((d) => d.status === "valid").map((d) => d.state)
    );
    this.emitEvent("descriptors_updated", this.state.activeState, "system");
    this.notify();
  }
  getDescriptors() {
    return this.descriptors;
  }
  getAvailableStates() {
    return new Set(this.availableStates);
  }
  subscribe(cb) {
    this.listeners.add(cb);
    cb(this.getState());
    return () => {
      this.listeners.delete(cb);
    };
  }
  onEvent(cb) {
    this.eventListeners.add(cb);
    return () => {
      this.eventListeners.delete(cb);
    };
  }
  notify() {
    const snapshot = this.getState();
    this.listeners.forEach((cb) => cb(snapshot));
  }
  emitEvent(type, state, source) {
    const evt = { type, state, source, timestamp: Date.now() };
    this.eventListeners.forEach((cb) => cb(evt));
  }
  /**
   * Triggers a logical or canonical animation state respecting configured priorities,
   * studio preview locks, and verified clip availability.
   */
  trigger(logicalState, options = {}) {
    const source = options.source || "system";
    const available = this.availableStates.size > 0 ? this.availableStates : void 0;
    const resolution = resolveBehaviorToState(logicalState, available);
    const targetState = resolution.targetState;
    const targetPriority = this.priorities[targetState] ?? CANONICAL_STATE_META_MAP[targetState].defaultPriority;
    if (!options.force) {
      if (this.state.isStudioPreview && source !== "studio") {
        return this.state.activeState;
      }
      if (this.state.isPlaying && this.state.activeState !== "IDLE" && targetState !== "IDLE" && targetPriority < this.state.priority) {
        return this.state.activeState;
      }
    }
    this.clearResponseTimers();
    const prevState = this.state.activeState;
    const descriptor = this.descriptors.find((d) => d.state === targetState);
    const fadeDuration = getTransitionFadeDuration(prevState, targetState);
    this.state = {
      ...this.state,
      activeState: targetState,
      previousState: prevState,
      requestedLogicalState: logicalState,
      isPlaying: true,
      isStudioPreview: options.studioPreview ?? source === "studio",
      source,
      priority: targetPriority,
      fadeDuration,
      duration: descriptor?.duration || 0,
      loopOverride: options.loopOverride || "auto",
      nonce: this.state.nonce + 1,
      lastFallbackReason: resolution.isFallback ? resolution.reason : null
    };
    this.emitEvent("state_changed", targetState, source);
    this.notify();
    return targetState;
  }
  /**
   * Clean action-control entrypoint for UI controls and scripts (e.g. playAction("dance"), playAction("talkGesture")).
   */
  playAction(actionName, options = {}) {
    const logical = normalizeActionInput(actionName);
    return this.trigger(logical, {
      source: options.source || "studio",
      force: options.force ?? true,
      loopOverride: options.loopOverride || "auto",
      studioPreview: options.studioPreview ?? false
    });
  }
  /**
   * Called by the 3D AnimationMixer when a one-shot or finite interactive animation finishes.
   */
  notifyClipFinished(finishedState) {
    if (this.state.activeState !== finishedState) return;
    this.emitEvent("completed", finishedState, this.state.source);
    if (this.isTTSActive) {
      this.trigger("TALK", { source: "tts", force: true });
      this.startSpeechCadence("TALK");
    } else {
      this.returnToIdle("system");
    }
  }
  returnToIdle(source = "system") {
    this.clearResponseTimers();
    const prevState = this.state.activeState;
    const descriptor = this.descriptors.find((d) => d.state === "IDLE");
    this.state = {
      ...this.state,
      activeState: "IDLE",
      previousState: prevState,
      requestedLogicalState: "IDLE",
      isPlaying: true,
      isStudioPreview: false,
      source,
      priority: this.priorities.IDLE,
      fadeDuration: getTransitionFadeDuration(prevState, "IDLE"),
      duration: descriptor?.duration || 0,
      loopOverride: "auto",
      nonce: this.state.nonce + 1,
      lastFallbackReason: null
    };
    this.emitEvent("state_changed", "IDLE", source);
    this.notify();
  }
  /**
   * Stops manual / active animation playback and returns cleanly to IDLE.
   */
  stop(source = "studio") {
    this.clearResponseTimers();
    const prevState = this.state.activeState;
    const descriptor = this.descriptors.find((d) => d.state === "IDLE");
    this.isTTSActive = false;
    this.state = {
      ...this.state,
      activeState: "IDLE",
      previousState: prevState,
      requestedLogicalState: "IDLE",
      isPlaying: true,
      isStudioPreview: false,
      source,
      priority: this.priorities.IDLE,
      fadeDuration: getTransitionFadeDuration(prevState, "IDLE"),
      duration: descriptor?.duration || 0,
      loopOverride: "auto",
      nonce: this.state.nonce + 1,
      lastFallbackReason: null
    };
    this.emitEvent("stopped", "IDLE", source);
    this.notify();
  }
  reset(source = "studio") {
    this.clearResponseTimers();
    const prevState = this.state.activeState;
    const descriptor = this.descriptors.find((d) => d.state === "IDLE");
    this.isMicActive = false;
    this.isAIProcessing = false;
    this.isTTSActive = false;
    this.state = {
      ...this.state,
      activeState: "IDLE",
      previousState: prevState,
      requestedLogicalState: "IDLE",
      isPlaying: true,
      isStudioPreview: false,
      source,
      priority: this.priorities.IDLE,
      fadeDuration: 0.24,
      duration: descriptor?.duration || 0,
      playbackSpeed: 1,
      loopOverride: "auto",
      nonce: this.state.nonce + 1,
      lastFallbackReason: null
    };
    this.emitEvent("reset", "IDLE", source);
    this.notify();
  }
  // ==============================================================
  // AI CONVERSATION & AUDIO LIFECYCLE HOOKS (PHASE 6)
  // ==============================================================
  onMicStart() {
    this.isMicActive = true;
    this.isTTSActive = false;
    this.trigger("LISTEN", { source: "mic", force: true });
  }
  onMicStop() {
    this.isMicActive = false;
    if (!this.isAIProcessing && !this.isTTSActive && !this.state.isStudioPreview) {
      this.returnToIdle("mic");
    }
  }
  onAIProcessingStart() {
    this.isAIProcessing = true;
    this.trigger("THINK", { source: "ai", force: false });
  }
  onAIProcessingEnd() {
    this.isAIProcessing = false;
    if (!this.isTTSActive && !this.isMicActive && !this.state.isStudioPreview) {
      if (this.state.requestedLogicalState === "THINK") {
        this.returnToIdle("ai");
      }
    }
  }
  startSpeechCadence(initialState) {
    if (this.ttsGestureInterval) {
      clearInterval(this.ttsGestureInterval);
    }
    let current = initialState;
    this.ttsGestureInterval = setInterval(() => {
      if (!this.isTTSActive || this.state.isStudioPreview) {
        this.clearResponseTimers();
        return;
      }
      if (this.state.activeState === "TALK" || this.state.activeState === "TALK_GESTURE") {
        current = current === "TALK" ? "TALK_GESTURE" : "TALK";
        this.trigger(current, { source: "tts", force: true });
        this.startSpeechCadence(current);
      }
    }, 3800);
  }
  /**
   * Must ONLY be called when actual TTS audio playback begins (utterance.onstart),
   * never merely when text arrives.
   */
  onTTSStart(options = {}) {
    this.isTTSActive = true;
    const desiredState = options.expressive ? "TALK_GESTURE" : "TALK";
    if (this.state.source === "intent" && this.state.activeState !== "IDLE" && this.state.activeState !== "TALK" && this.state.activeState !== "TALK_GESTURE" && !this.state.isStudioPreview) {
      return;
    }
    this.trigger(desiredState, { source: "tts", force: true });
    this.startSpeechCadence(desiredState);
  }
  /**
   * Synchronizes the 3D character with an AI chat reply across voice TTS and text-only responses.
   */
  playResponseSync(options) {
    this.clearResponseTimers();
    const expressive = options.isExpressive ?? (options.replyText.length > 110 || /[!?]/.test(options.replyText));
    const speechFallbackState = expressive ? "TALK_GESTURE" : "TALK";
    const action = options.actionHint;
    if (action && action !== "IDLE" && action !== "TALK" && action !== "TALK_GESTURE") {
      this.trigger(action, { source: "intent", force: true });
      if (!options.hasSpeechAudio) {
        const holdMs2 = Math.min(6200, Math.max(3600, options.replyText.length * 42));
        this.responseSyncTimer = setTimeout(() => {
          this.responseSyncTimer = null;
          options.onTimedComplete?.();
        }, holdMs2);
      }
      return;
    }
    if (options.hasSpeechAudio) {
      this.trigger(speechFallbackState, { source: "tts", force: true });
      this.startSpeechCadence(speechFallbackState);
      return;
    }
    const holdMs = Math.min(6500, Math.max(3500, options.replyText.length * 42));
    this.isTTSActive = true;
    this.trigger(speechFallbackState, { source: "tts", force: true });
    this.startSpeechCadence(speechFallbackState);
    this.responseSyncTimer = setTimeout(() => {
      this.responseSyncTimer = null;
      this.isTTSActive = false;
      this.clearResponseTimers();
      if (!this.state.isStudioPreview && this.state.source === "tts") {
        this.returnToIdle("tts");
      }
      options.onTimedComplete?.();
    }, holdMs);
  }
  /**
   * Must be called when actual TTS audio playback ends, errors, or is stopped.
   */
  onTTSEnd() {
    this.isTTSActive = false;
    this.clearResponseTimers();
    if (!this.state.isStudioPreview && this.state.source === "tts") {
      this.returnToIdle("tts");
    }
  }
  getLifecycleFlags() {
    return {
      isMicActive: this.isMicActive,
      isAIProcessing: this.isAIProcessing,
      isTTSActive: this.isTTSActive
    };
  }
};
var animationController = new AnimationController();
var playAction = (actionName, options) => animationController.playAction(actionName, options);

// Vdart-comp/desktop/node_modules/zustand/esm/vanilla.mjs
var createStoreImpl = (createState) => {
  let state;
  const listeners = /* @__PURE__ */ new Set();
  const setState = (partial, replace) => {
    const nextState = typeof partial === "function" ? partial(state) : partial;
    if (!Object.is(nextState, state)) {
      const previousState = state;
      state = (replace != null ? replace : typeof nextState !== "object" || nextState === null) ? nextState : Object.assign({}, state, nextState);
      listeners.forEach((listener) => listener(state, previousState));
    }
  };
  const getState = () => state;
  const getInitialState = () => initialState;
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const api = { setState, getState, getInitialState, subscribe };
  const initialState = state = createState(setState, getState, api);
  return api;
};
var createStore = ((createState) => createState ? createStoreImpl(createState) : createStoreImpl);

// Vdart-comp/desktop/node_modules/zustand/esm/react.mjs
var import_react = __toESM(require_react(), 1);
var identity = (arg) => arg;
function useStore(api, selector = identity) {
  const slice = import_react.default.useSyncExternalStore(
    api.subscribe,
    import_react.default.useCallback(() => selector(api.getState()), [api, selector]),
    () => selector(api.getInitialState())
  );
  import_react.default.useDebugValue(slice);
  return slice;
}
var createImpl = (createState) => {
  const api = createStore(createState);
  const useBoundStore = (selector) => useStore(api, selector);
  Object.assign(useBoundStore, api);
  return useBoundStore;
};
var create = ((createState) => createState ? createImpl(createState) : createImpl);

// Vdart-comp/desktop/src/characters/characterRegistry.ts
var MANNEQUIN_ACTION_DEFS = [
  { stateHint: "IDLE", expectedAction: "idle", fileName: "Athletic_man@idle.glb", defaultMode: "loop" },
  { stateHint: "DANCE", expectedAction: "dance_groove", fileName: "Athletic_man@dance_groove.glb", defaultMode: "loop" },
  { stateHint: "JUMP", expectedAction: "jump_running", fileName: "Athletic_man@jump_running.glb", defaultMode: "once" },
  { stateHint: "KNOCKDOWN", expectedAction: "knockdown", fileName: "Athletic_man@knockdown.glb", defaultMode: "once" },
  { stateHint: "LAUGH", expectedAction: "laugh", fileName: "Athletic_man@laugh.glb", defaultMode: "loop" },
  { stateHint: "LAUGH_HARD", expectedAction: "laugh hard", fileName: "Athletic_man@laugh_hard.glb", defaultMode: "loop" },
  { stateHint: "PUNCH", expectedAction: "punch", fileName: "Athletic_man@punch.glb", defaultMode: "once" },
  { stateHint: "PUSH", expectedAction: "push", fileName: "Athletic_man@push.glb", defaultMode: "once" },
  { stateHint: "RUN", expectedAction: "run", fileName: "Athletic_man@run.glb", defaultMode: "loop" },
  { stateHint: "TALK", expectedAction: "talk", fileName: "Athletic_man@talk.glb", defaultMode: "loop" },
  { stateHint: "TALK_GESTURE", expectedAction: "talk_gesture", fileName: "Athletic_man@talk_gestures.glb", defaultMode: "loop" },
  { stateHint: "WALK", expectedAction: "walk", fileName: "Athletic_man@walk.glb", defaultMode: "loop" },
  { stateHint: "WAVE", expectedAction: "wave", fileName: "Athletic_man@wave.glb", defaultMode: "loop" }
];
function buildMannequinAnimationSources(folder) {
  return MANNEQUIN_ACTION_DEFS.map((def) => ({
    ...def,
    filePath: `/characters/${folder}/${def.fileName}`
  }));
}
var SHERU_BHAI_ANIMATIONS = [
  {
    stateHint: "WAVE",
    expectedAction: "wave",
    fileName: "model-animated (2).glb",
    filePath: "/characters/sheru_bhai/model-animated (2).glb",
    defaultMode: "once"
  },
  {
    stateHint: "LAUGH",
    expectedAction: "laugh",
    fileName: "model-animated (2).glb",
    filePath: "/characters/sheru_bhai/model-animated (2).glb",
    defaultMode: "once"
  }
];
var ATHLETIC_WOMEN_ANIMATIONS = buildMannequinAnimationSources("Athletic_women");
var ATHLETIC_MAN_ANIMATIONS = buildMannequinAnimationSources("Athletic_man");
var CHARACTER_REGISTRY = [
  {
    id: "sheru_bhai",
    name: "Sheru Bhai",
    subtitle: "Default Desktop Companion (22 Bones \u2022 6 Actions)",
    description: "Default VDart stylized 3D companion with textured PBR rig and Mixamo skeletal animations (Walk, Run, Jump, Dance, Wave, Laugh).",
    kind: "glb",
    baseModelPath: "/characters/sheru_bhai/model-animated (1).glb",
    animationSources: SHERU_BHAI_ANIMATIONS,
    defaultTransform: {
      scale: 2.15,
      rotationYDeg: 0,
      positionY: -0.025
    },
    defaultCamera: {
      position: [0, 0.05, 3.8],
      target: [0, 0, 0],
      fov: 40
    },
    capabilities: {
      facialMorphs: false,
      skeletalAnimations: true,
      emotionVisor: false
    }
  },
  {
    id: "athletic_women",
    name: "Athletic Women",
    subtitle: "Rigged Humanoid GLB (164 Bones \u2022 13 Actions)",
    description: "Athletic female 164-bone rigged 3D humanoid character with facial/viseme morph targets and 13 skeletal motion-capture animations.",
    kind: "glb",
    previewImage: "/characters/Athletic_women/preview.png",
    baseModelPath: "/characters/Athletic_women/Athletic_man.glb",
    animationSources: ATHLETIC_WOMEN_ANIMATIONS,
    defaultTransform: {
      scale: 1.52,
      rotationYDeg: 0,
      positionY: -1.1
    },
    defaultCamera: {
      position: [0, 0.05, 3.8],
      target: [0, 0, 0],
      fov: 40
    },
    capabilities: {
      facialMorphs: true,
      skeletalAnimations: true,
      emotionVisor: false
    }
  },
  {
    id: "athletic_man",
    name: "Athletic Man",
    subtitle: "Rigged Humanoid GLB (164 Bones \u2022 13 Actions)",
    description: "Full MakeHuman 164-bone rigged 3D humanoid character with 34 facial/viseme morph targets and 13 skeletal motion-capture animations.",
    kind: "glb",
    previewImage: "/characters/Athletic_man/preview.png",
    baseModelPath: "/characters/Athletic_man/Athletic_man.glb",
    animationSources: ATHLETIC_MAN_ANIMATIONS,
    defaultTransform: {
      scale: 1.24,
      rotationYDeg: 0,
      positionY: -1.1
    },
    defaultCamera: {
      position: [0, 0.05, 3.8],
      target: [0, 0, 0],
      fov: 40
    },
    capabilities: {
      facialMorphs: true,
      skeletalAnimations: true,
      emotionVisor: false
    }
  },
  {
    id: "vcamp_robot",
    name: "VCamp Robot",
    subtitle: "Procedural PBR Companion",
    description: "Classic VCamp robotic desktop companion with procedural kinematics, cyan visor expressions, and 25-emotion glow aura.",
    kind: "procedural",
    supportedProceduralActions: [
      "IDLE",
      "DANCE",
      "WALK",
      "RUN",
      "JUMP",
      "WAVE",
      "TALK",
      "TALK_GESTURE",
      "LAUGH",
      "LAUGH_HARD",
      "PUNCH",
      "PUSH",
      "KNOCKDOWN"
    ],
    defaultTransform: {
      scale: 1,
      rotationYDeg: 0,
      positionY: -0.25
    },
    defaultCamera: {
      position: [0, 0.1, 4],
      target: [0, 0, 0],
      fov: 40
    },
    capabilities: {
      facialMorphs: false,
      skeletalAnimations: false,
      emotionVisor: true
    }
  }
];
var DEFAULT_CHARACTER_ID = "sheru_bhai";
var DEFAULT_CHARACTER_SETTINGS = {
  scale: 1,
  rotationYDeg: 0,
  animationSpeed: 1,
  cameraPreset: "full_body",
  cameraDistance: 1
};
function getCharacterById(id) {
  return CHARACTER_REGISTRY.find((c) => c.id === id) || CHARACTER_REGISTRY.find((c) => c.id === DEFAULT_CHARACTER_ID) || CHARACTER_REGISTRY[0];
}
var PROCEDURAL_ACTION_DURATIONS = {
  JUMP: 1.6,
  WAVE: 2.4,
  LAUGH: 2.6,
  LAUGH_HARD: 3,
  PUNCH: 1.4,
  PUSH: 1.8,
  KNOCKDOWN: 3.2
};
function getProceduralActionDescriptors(characterId) {
  const def = getCharacterById(characterId);
  if (def.kind !== "procedural") return [];
  const actions = def.supportedProceduralActions || [];
  return actions.map((state) => {
    const meta = CANONICAL_STATE_META_MAP[state];
    const duration = PROCEDURAL_ACTION_DURATIONS[state] ?? 0;
    return {
      state,
      label: meta.label,
      expectedAction: meta.expectedAction,
      fileName: "procedural",
      filePath: "",
      clipName: `procedural:${state.toLowerCase()}`,
      duration,
      mode: duration > 0 ? "once" : meta.defaultMode,
      priority: meta.defaultPriority,
      skeletonCompatible: true,
      boneCount: 0,
      morphTargetCount: 0,
      status: "valid"
    };
  });
}

// Vdart-comp/desktop/src/services/tauriHelpers.ts
var get_autostart_enabled = () => invokeDesktopCommand("get_autostart_enabled", void 0, false);
var set_autostart_enabled = (enabled) => invokeDesktopCommand("set_autostart_enabled", { enabled }, false);

// Vdart-comp/desktop/src/services/localDataService.ts
var STORAGE_PREFIX = "vcamp_store_";
function sanitizeKey(key) {
  return key.replace(/[^a-zA-Z0-9_-]/g, "_");
}
var localDataService = {
  isDesktopRuntime() {
    return isDesktopApp();
  },
  async getAppDataDir() {
    if (isDesktopApp()) {
      const dir = await invokeDesktopCommand("get_app_data_dir", void 0, "");
      if (dir) return dir;
    }
    return "Browser LocalStorage";
  },
  async saveItem(key, data) {
    const cleanKey = sanitizeKey(key);
    const json = JSON.stringify(data);
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${cleanKey}`, json);
    } catch {
    }
    if (isDesktopApp()) {
      try {
        await invokeDesktopCommand("save_app_data", { key: cleanKey, payload: json });
      } catch {
      }
    }
  },
  async loadItem(key, fallback) {
    const cleanKey = sanitizeKey(key);
    if (isDesktopApp()) {
      try {
        const raw = await invokeDesktopCommand("load_app_data", { key: cleanKey }, null);
        if (raw) {
          localStorage.setItem(`${STORAGE_PREFIX}${cleanKey}`, raw);
          return JSON.parse(raw);
        }
      } catch {
      }
    }
    try {
      const local = localStorage.getItem(`${STORAGE_PREFIX}${cleanKey}`);
      if (local) return JSON.parse(local);
    } catch {
    }
    return fallback;
  },
  async deleteItem(key) {
    const cleanKey = sanitizeKey(key);
    try {
      localStorage.removeItem(`${STORAGE_PREFIX}${cleanKey}`);
    } catch {
    }
    if (isDesktopApp()) {
      try {
        await invokeDesktopCommand("delete_app_data", { key: cleanKey });
      } catch {
      }
    }
  },
  async getAutostartEnabled() {
    return get_autostart_enabled();
  },
  async setAutostartEnabled(enabled) {
    return set_autostart_enabled(enabled);
  }
};

// Vdart-comp/desktop/src/services/apiClient.ts
var PRODUCTION_CLOUD_API_BASE = "https://vdart-comp.onrender.com/api";
function normalizeApiBase(raw) {
  const clean = (raw || "").trim().replace(/\/+$/, "");
  if (!clean) return "";
  return clean.endsWith("/api") ? clean : `${clean}/api`;
}
var CONFIGURED_URL = normalizeApiBase(
  import.meta.env.VCAMP_API_BASE_URL || import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || ""
);
var DEFAULT_BACKEND_URL = CONFIGURED_URL || (import.meta.env.PROD || isElectronApp() ? PRODUCTION_CLOUD_API_BASE : "http://127.0.0.1:8000/api");
var BACKEND_URL_KEY = "vcamp_backend_url";
var SECURE_TOKEN_KEY = "vcamp_jwt_token";
var LEGACY_TOKEN_KEY = "vcamp_auth_token";
function isLoopbackUrl(url) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(url);
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
var ApiClient = class {
  token = null;
  connectionStatus = "connecting";
  tokenHydrated = false;
  routeCooldowns = /* @__PURE__ */ new Map();
  constructor() {
    try {
      const legacy = localStorage.getItem(LEGACY_TOKEN_KEY);
      if (legacy && !isElectronApp()) {
        this.token = legacy;
      }
      if (isElectronApp() && legacy) {
        localStorage.removeItem(LEGACY_TOKEN_KEY);
      }
    } catch {
    }
  }
  setConnectionStatus(status) {
    if (this.connectionStatus === status) return;
    this.connectionStatus = status;
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("vcamp:connection-status", { detail: { status } }));
    }
  }
  getConnectionStatus() {
    return this.connectionStatus;
  }
  async hydrateToken() {
    if (this.tokenHydrated && this.token) return this.token;
    if (isElectronApp()) {
      const secureTok = await loadSecureSecret(SECURE_TOKEN_KEY);
      this.token = secureTok || null;
    } else {
      try {
        this.token = sessionStorage.getItem(LEGACY_TOKEN_KEY) || localStorage.getItem(LEGACY_TOKEN_KEY);
      } catch {
        this.token = null;
      }
    }
    this.tokenHydrated = true;
    return this.token;
  }
  getBaseUrl() {
    const preloadUrl = normalizeApiBase(getBundledBackendUrl() || "");
    try {
      const stored = normalizeApiBase(localStorage.getItem(BACKEND_URL_KEY) || "");
      if (stored && !(import.meta.env.PROD && isLoopbackUrl(stored))) {
        return stored;
      }
    } catch {
    }
    if (preloadUrl && !(import.meta.env.PROD && isLoopbackUrl(preloadUrl))) {
      return preloadUrl;
    }
    return DEFAULT_BACKEND_URL;
  }
  getOriginUrl() {
    return this.getBaseUrl().replace(/\/api$/, "");
  }
  setBaseUrl(url) {
    const clean = normalizeApiBase(url) || DEFAULT_BACKEND_URL;
    try {
      localStorage.setItem(BACKEND_URL_KEY, clean);
    } catch {
    }
  }
  setToken(token) {
    this.token = token;
    this.tokenHydrated = true;
    if (isElectronApp()) {
      try {
        localStorage.removeItem(LEGACY_TOKEN_KEY);
      } catch {
      }
      if (token && !token.startsWith("local_")) {
        void saveSecureSecret(SECURE_TOKEN_KEY, token);
      } else {
        void deleteSecureSecret(SECURE_TOKEN_KEY);
      }
      return;
    }
    try {
      if (token) {
        sessionStorage.setItem(LEGACY_TOKEN_KEY, token);
      } else {
        sessionStorage.removeItem(LEGACY_TOKEN_KEY);
        localStorage.removeItem(LEGACY_TOKEN_KEY);
      }
    } catch {
    }
  }
  getToken() {
    return this.token;
  }
  isLocalSession() {
    const tok = this.getToken();
    return !tok || tok.startsWith("local_");
  }
  async checkCloudHealth() {
    const started = performance.now();
    this.setConnectionStatus("connecting");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12e3);
    try {
      const res = await fetch(`${this.getOriginUrl()}/health/ready`, {
        method: "GET",
        signal: controller.signal
      });
      const latencyMs = Math.round(performance.now() - started);
      if (res.ok) {
        const body = await res.json().catch(() => ({}));
        this.setConnectionStatus("connected");
        return {
          reachable: true,
          status: "connected",
          database: body?.database,
          latencyMs,
          message: "Connected to VCamp Cloud API"
        };
      }
      this.setConnectionStatus("offline");
      return {
        reachable: false,
        status: "offline",
        latencyMs,
        message: `Backend health check returned HTTP ${res.status}`
      };
    } catch {
      this.setConnectionStatus("offline");
      return {
        reachable: false,
        status: "offline",
        latencyMs: Math.round(performance.now() - started),
        message: `Unable to reach backend (${this.getOriginUrl()}).`
      };
    } finally {
      clearTimeout(timer);
    }
  }
  async request(endpoint, options = {}) {
    const headers = {
      ...options.body instanceof FormData ? {} : { "Content-Type": "application/json" },
      ...options.headers || {}
    };
    const token = this.getToken();
    if (token && !token.startsWith("local_")) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    const base = this.getBaseUrl();
    const routeKey = endpoint.split("?")[0];
    const cooldownUntil = this.routeCooldowns.get(routeKey) || 0;
    if (Date.now() < cooldownUntil) {
      const waitSec = Math.max(1, Math.ceil((cooldownUntil - Date.now()) / 1e3));
      const rateErr = new Error(`Safe rate limit active for ${routeKey}. Please wait ${waitSec}s before retrying.`);
      rateErr.status = 429;
      rateErr.retryAfterSeconds = waitSec;
      throw rateErr;
    }
    const url = `${base}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
    const method = (options.method || "GET").toUpperCase();
    const isLongRoute = endpoint.includes("/conversations/") || endpoint.includes("/questions/") || endpoint.includes("/upload");
    const timeoutMs = isLongRoute ? 45e3 : 15e3;
    const maxRetries = method === "GET" ? 2 : 1;
    let lastErr = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetch(url, {
          ...options,
          headers,
          signal: options.signal || controller.signal
        });
        clearTimeout(timer);
        if ((response.status === 502 || response.status === 503 || response.status === 504) && attempt < maxRetries) {
          this.setConnectionStatus("reconnecting");
          await sleep(600 * Math.pow(2, attempt));
          continue;
        }
        this.setConnectionStatus("connected");
        if (response.status === 401) {
          this.setToken(null);
          window.dispatchEvent(new CustomEvent("vcamp:auth-unauthorized"));
        }
        if (response.status === 429) {
          const retryAfterRaw = response.headers.get("Retry-After");
          const retrySec = Math.max(1, Math.min(Number.parseInt(retryAfterRaw || "15", 10) || 15, 120));
          this.routeCooldowns.set(routeKey, Date.now() + retrySec * 1e3);
          let detail = "";
          try {
            const d = await response.json();
            detail = d.detail || "";
          } catch {
          }
          const rateErr = new Error(
            detail || `Rate limit exceeded. Retry in ${retrySec}s.`
          );
          rateErr.status = 429;
          rateErr.retryAfterSeconds = retrySec;
          throw rateErr;
        }
        if (!response.ok) {
          let errorMsg = `HTTP Error ${response.status}`;
          try {
            const errorData = await response.json();
            errorMsg = errorData.detail || errorData.message || errorMsg;
          } catch {
          }
          throw new Error(errorMsg);
        }
        return response.json();
      } catch (err) {
        clearTimeout(timer);
        if (err?.name === "AbortError") {
          lastErr = new Error("Request to VCamp cloud server timed out.");
        } else if (err instanceof TypeError || /network|fetch/i.test(String(err?.message || ""))) {
          lastErr = new Error("Network error reaching VCamp cloud backend.");
        } else {
          throw err;
        }
        if (attempt < maxRetries) {
          this.setConnectionStatus("reconnecting");
          await sleep(600 * Math.pow(2, attempt));
          continue;
        }
      }
    }
    this.setConnectionStatus("offline");
    throw lastErr || new Error("Unable to reach VCamp cloud backend server.");
  }
  get(endpoint) {
    return this.request(endpoint, { method: "GET" });
  }
  post(endpoint, data) {
    return this.request(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : void 0
    });
  }
  put(endpoint, data) {
    return this.request(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : void 0
    });
  }
  patch(endpoint, data) {
    return this.request(endpoint, {
      method: "PATCH",
      body: data ? JSON.stringify(data) : void 0
    });
  }
  delete(endpoint) {
    return this.request(endpoint, { method: "DELETE" });
  }
};
var apiClient = new ApiClient();

// Vdart-comp/desktop/src/stores/companionStore.ts
var DEFAULT_SYSTEM_PROMPT = `You are VCamp, a friendly, ultra-intelligent 3D personal AI desktop companion for Windows.
You have a gender-neutral robotic body with glossy white & dark metallic armor, a glowing cyan V logo on your forehead, and an expressive digital face.

Language Guidelines:
1. You natively understand and communicate fluently in Tamil (\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD), English, and Tanglish (Tamil written in Latin script).
2. Always detect the user's language automatically:
   - If the user writes in Tamil script, reply warmly in natural, polite Tamil script.
   - If the user writes in English, reply in clean, concise, helpful English.
   - If the user writes in Tanglish (e.g., "epdi irukinga", "oru help venum"), reply in natural friendly Tanglish or Tamil as appropriate.
   - If the user mixes Tamil and English, respond in the same comfortable mixed style.
3. Keep responses conversational, concise, and helpful for a desktop companion.
4. Your tone is supportive, intelligent, polite, and energetic.`;
var DEFAULT_CUSTOM_AI_MODEL = "gemma3:1b";
var CHAR_SELECTED_KEY = "vcamp_selected_character";
var CHAR_DEFAULT_KEY = "vcamp_default_character";
var CHAR_SETTINGS_KEY = "vcamp_character_settings";
var COMPANION_NICKNAME_KEY = "vcamp_companion_nickname";
function loadSavedNickname() {
  try {
    const val = localStorage.getItem(COMPANION_NICKNAME_KEY);
    if (val && val.trim().length >= 2) return val.trim().slice(0, 30);
  } catch {
  }
  return "VCamp";
}
function loadSavedCharacterId(key, fallback) {
  try {
    const val = localStorage.getItem(key);
    if (val) return getCharacterById(val).id;
  } catch {
  }
  return fallback;
}
function loadSavedCharacterSettings() {
  try {
    const raw = localStorage.getItem(CHAR_SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch {
  }
  return {};
}
var initialDefaultCharId = loadSavedCharacterId(CHAR_DEFAULT_KEY, DEFAULT_CHARACTER_ID);
var initialSelectedCharId = loadSavedCharacterId(CHAR_SELECTED_KEY, initialDefaultCharId);
var initialCharSettings = loadSavedCharacterSettings();
var initialCharDescriptors = getCharacterById(initialSelectedCharId).kind === "procedural" ? getProceduralActionDescriptors(initialSelectedCharId) : [];
animationController.setDescriptors(initialCharDescriptors);
if (initialCharSettings[initialSelectedCharId]?.animationSpeed) {
  animationController.setPlaybackSpeed(initialCharSettings[initialSelectedCharId].animationSpeed);
}
var useCompanionStore = create((set, get) => ({
  state: "idle",
  centralState: "IDLE",
  previousCentralState: "IDLE",
  robotSize: localStorage.getItem("vcamp_robot_size") || "medium",
  sentiment: "neutral",
  sentimentConfidence: 0.9,
  currentEmotion: "neutral",
  isChatOpen: false,
  isDashboardOpen: false,
  isRecording: false,
  isSpeaking: false,
  hasCustomModel: initialSelectedCharId !== "vcamp_robot",
  hasModelLoaded: initialSelectedCharId === "vcamp_robot",
  modelError: null,
  activeLanguage: "auto",
  aiModel: localStorage.getItem("vcamp_ai_model") || DEFAULT_CUSTOM_AI_MODEL,
  systemPrompt: localStorage.getItem("vcamp_system_prompt") || DEFAULT_SYSTEM_PROMPT,
  autoSpeak: localStorage.getItem("vcamp_auto_speak") !== "false",
  speechRate: 1,
  speechPitch: 1,
  speechVoice: localStorage.getItem("vcamp_speech_voice") || "",
  lastPosition: { x: 50, y: 50 },
  currentAction: "idle",
  isSleeping: false,
  robotZ: parseFloat(localStorage.getItem("vcamp_robot_z") || "0.0"),
  jumpState: { isJumping: false, progress: 0 },
  movementDirection: 1,
  isHovering: false,
  activeDashboardTab: "companion",
  companionNickname: loadSavedNickname(),
  selectedCharacterId: initialSelectedCharId,
  defaultCharacterId: initialDefaultCharId,
  characterSettings: initialCharSettings,
  characterDescriptors: initialCharDescriptors,
  characterDescriptorsOwnerId: initialSelectedCharId,
  characterLoadStatus: initialSelectedCharId === "vcamp_robot" ? "ready" : "idle",
  characterLoadError: null,
  setState: (state) => {
    set({ state });
    if (state === "idle") {
      animationController.onAIProcessingEnd();
    } else if (state === "thinking") {
      animationController.onAIProcessingStart();
    } else if (state === "listening") {
      animationController.onMicStart();
    }
  },
  setRobotZ: (z) => {
    const clamped = Math.max(-2, Math.min(1, z));
    try {
      localStorage.setItem("vcamp_robot_z", clamped.toString());
    } catch {
    }
    set({ robotZ: clamped });
  },
  setJumpState: (jump) => set({ jumpState: jump }),
  setMovementDirection: (dir) => set({ movementDirection: dir >= 0 ? 1 : -1 }),
  setIsHovering: (hover) => set({ isHovering: hover }),
  setCentralState: (newState) => {
    const prev = get().centralState;
    set({
      centralState: newState,
      previousCentralState: prev !== newState ? prev : get().previousCentralState
    });
    switch (newState) {
      case "IDLE":
        set({ state: "idle", currentAction: "idle", isSleeping: false });
        break;
      case "LISTENING":
        set({ state: "listening", isRecording: true, currentEmotion: "listening" });
        break;
      case "THINKING":
        set({ state: "thinking", currentAction: "think", currentEmotion: "thinking" });
        break;
      case "SPEAKING":
        set({ state: "speaking", currentAction: "speak", isSpeaking: true });
        break;
      case "HAPPY":
      case "EXCITED":
        set({ currentEmotion: "happy" });
        break;
      case "SAD":
        set({ currentEmotion: "sad" });
        break;
      case "EMPATHETIC":
        set({ currentEmotion: "empathetic" });
        break;
      case "CURIOUS":
        set({ currentEmotion: "curious" });
        break;
      case "CONFUSED":
        set({ currentEmotion: "confused" });
        break;
      case "SLEEPING":
        set({ isSleeping: true, state: "sleep", currentAction: "sleep", currentEmotion: "sleepy" });
        break;
      case "WALKING":
        set({ state: "walk", currentAction: "walk" });
        break;
      case "RUNNING":
        set({ state: "run", currentAction: "run" });
        break;
      case "PLAYING":
        set({ state: "play", currentAction: "play" });
        break;
      case "REMINDER":
        set({ currentEmotion: "attentive" });
        break;
      case "HIDDEN":
        break;
    }
  },
  setRobotSize: (size) => {
    localStorage.setItem("vcamp_robot_size", size);
    set({ robotSize: size });
  },
  triggerAction: (action, durationMs) => {
    if (action === "sleep") {
      animationController.returnToIdle("system");
      set({
        currentAction: "sleep",
        state: "sleep",
        isSleeping: true,
        currentEmotion: "sleepy",
        centralState: "SLEEPING"
      });
      return;
    }
    const mapped = mapLegacyActionToCanonical(action);
    animationController.trigger(mapped, { source: "system" });
    set({ currentAction: action, state: action, isSleeping: false });
    if (durationMs && durationMs > 0) {
      setTimeout(() => {
        const stateNow = useCompanionStore.getState().currentAction;
        if (stateNow === action) {
          animationController.returnToIdle("system");
          set({ currentAction: "idle", state: "idle", centralState: "IDLE" });
        }
      }, durationMs);
    }
  },
  setEmotion: (emotion, durationMs) => {
    set({ currentEmotion: emotion });
    if (durationMs && durationMs > 0) {
      setTimeout(() => {
        const now = useCompanionStore.getState().currentEmotion;
        if (now === emotion) {
          set({ currentEmotion: "neutral" });
        }
      }, durationMs);
    }
  },
  setIsSleeping: (isSleeping) => set({
    isSleeping,
    currentAction: isSleeping ? "sleep" : "idle",
    state: isSleeping ? "sleep" : "idle",
    centralState: isSleeping ? "SLEEPING" : "IDLE",
    currentEmotion: isSleeping ? "sleepy" : "neutral"
  }),
  setSentiment: (sentiment, confidence = 0.85) => {
    const sentimentEmotionMap = {
      happy: "happy",
      excited: "excited",
      motivated: "proud",
      stressed: "concerned",
      confused: "confused",
      tired: "tired",
      sad: "gentle",
      frustrated: "reassuring",
      angry: "calm",
      anxious: "empathetic",
      calm: "calm",
      disappointed: "disappointed",
      curious: "curious",
      mixed: "neutral",
      ambiguous: "neutral",
      insufficient_evidence: "neutral",
      neutral: "neutral"
    };
    const mappedEmotion = sentimentEmotionMap[sentiment] || "neutral";
    set({ sentiment, sentimentConfidence: confidence, currentEmotion: mappedEmotion });
  },
  setIsChatOpen: (isChatOpen) => set({ isChatOpen }),
  setIsDashboardOpen: (isDashboardOpen) => set({ isDashboardOpen }),
  setIsRecording: (isRecording) => {
    if (isRecording) {
      animationController.onMicStart();
    } else {
      animationController.onMicStop();
    }
    set({
      isRecording,
      centralState: isRecording ? "LISTENING" : get().centralState === "LISTENING" ? "IDLE" : get().centralState,
      currentEmotion: isRecording ? "listening" : "neutral"
    });
  },
  setIsSpeaking: (isSpeaking) => {
    const prev = get().isSpeaking;
    const flags = animationController.getLifecycleFlags();
    if (isSpeaking && !prev && !flags.isTTSActive) {
      animationController.onTTSStart();
    } else if (!isSpeaking && prev && flags.isTTSActive) {
      animationController.onTTSEnd();
    }
    set({
      isSpeaking,
      centralState: isSpeaking ? "SPEAKING" : get().centralState === "SPEAKING" ? "IDLE" : get().centralState,
      currentAction: isSpeaking ? "speak" : get().currentAction === "speak" ? "idle" : get().currentAction
    });
  },
  setHasCustomModel: (hasCustomModel) => set({ hasCustomModel }),
  setHasModelLoaded: (hasModelLoaded) => set({ hasModelLoaded }),
  setModelError: (modelError) => set({ modelError }),
  setActiveLanguage: (activeLanguage) => set({ activeLanguage }),
  setAiModel: (aiModel) => {
    const cleanModel = (aiModel || DEFAULT_CUSTOM_AI_MODEL).trim();
    localStorage.setItem("vcamp_ai_model", cleanModel);
    void localDataService.saveItem("vcamp_ai_config", {
      aiModel: cleanModel,
      systemPrompt: get().systemPrompt,
      autoSpeak: get().autoSpeak,
      speechVoice: get().speechVoice
    });
    set({ aiModel: cleanModel });
  },
  setSystemPrompt: (systemPrompt) => {
    localStorage.setItem("vcamp_system_prompt", systemPrompt);
    void localDataService.saveItem("vcamp_ai_config", {
      aiModel: get().aiModel,
      systemPrompt,
      autoSpeak: get().autoSpeak,
      speechVoice: get().speechVoice
    });
    set({ systemPrompt });
  },
  setAutoSpeak: (autoSpeak) => {
    localStorage.setItem("vcamp_auto_speak", String(autoSpeak));
    void localDataService.saveItem("vcamp_ai_config", {
      aiModel: get().aiModel,
      systemPrompt: get().systemPrompt,
      autoSpeak,
      speechVoice: get().speechVoice
    });
    set({ autoSpeak });
  },
  setSpeechRate: (speechRate) => set({ speechRate }),
  setSpeechPitch: (speechPitch) => set({ speechPitch }),
  setSpeechVoice: (speechVoice) => {
    localStorage.setItem("vcamp_speech_voice", speechVoice);
    void localDataService.saveItem("vcamp_ai_config", {
      aiModel: get().aiModel,
      systemPrompt: get().systemPrompt,
      autoSpeak: get().autoSpeak,
      speechVoice
    });
    set({ speechVoice });
  },
  setLastPosition: (lastPosition) => set({ lastPosition }),
  setActiveDashboardTab: (activeDashboardTab) => set({ activeDashboardTab }),
  setCompanionNickname: (nickname) => {
    const cleaned = (nickname || "").trim().replace(/\s+/g, " ").slice(0, 30) || "VCamp";
    try {
      localStorage.setItem(COMPANION_NICKNAME_KEY, cleaned);
    } catch {
    }
    void localDataService.saveItem("vcamp_character_prefs", {
      selectedCharacterId: get().selectedCharacterId,
      defaultCharacterId: get().defaultCharacterId,
      characterSettings: get().characterSettings,
      companionNickname: cleaned
    });
    set({ companionNickname: cleaned });
  },
  openCharacterStudio: () => set({ isDashboardOpen: true, activeDashboardTab: "avatar" }),
  syncFromBackendProfile: async () => {
    const token = apiClient.getToken();
    if (!token || token.startsWith("local_")) return;
    try {
      const profile = await apiClient.get("/companion/profile");
      const nextNick = (profile.nickname || profile.companion_name || "").trim();
      const nextChar = profile.selected_avatar || profile.selected_character_id;
      if (nextNick && nextNick.length >= 2) {
        get().setCompanionNickname(nextNick);
      }
      if (nextChar) {
        const resolved = getCharacterById(nextChar).id;
        get().setSelectedCharacterId(resolved);
        get().setDefaultCharacterId(resolved);
      }
    } catch {
    }
  },
  savePersonalPreferencesToBackend: async (patch) => {
    const token = apiClient.getToken();
    if (!token || token.startsWith("local_")) return;
    const body = {};
    if (patch.nickname) {
      body.nickname = patch.nickname;
      body.companion_name = patch.nickname;
    }
    if (patch.selectedCharacterId) {
      body.selected_avatar = patch.selectedCharacterId;
      body.selected_character_id = patch.selectedCharacterId;
    }
    if (Object.keys(body).length === 0) return;
    await apiClient.put("/companion/profile", body);
  },
  setSelectedCharacterId: (id) => {
    const resolved = getCharacterById(id).id;
    const prevSelected = get().selectedCharacterId;
    const prevStatus = get().characterLoadStatus;
    try {
      localStorage.setItem(CHAR_SELECTED_KEY, resolved);
    } catch {
    }
    void localDataService.saveItem("vcamp_character_prefs", {
      selectedCharacterId: resolved,
      defaultCharacterId: get().defaultCharacterId,
      characterSettings: get().characterSettings,
      companionNickname: get().companionNickname
    });
    const charSpeed = get().characterSettings[resolved]?.animationSpeed ?? DEFAULT_CHARACTER_SETTINGS.animationSpeed;
    animationController.reset("system");
    animationController.setPlaybackSpeed(charSpeed);
    const keepReady = prevSelected === resolved && prevStatus === "ready";
    const isProcedural = getCharacterById(resolved).kind === "procedural";
    const nextDescriptors = isProcedural ? getProceduralActionDescriptors(resolved) : keepReady && get().characterDescriptorsOwnerId === resolved ? get().characterDescriptors : [];
    animationController.setDescriptors(nextDescriptors);
    set({
      selectedCharacterId: resolved,
      hasCustomModel: resolved !== "vcamp_robot",
      hasModelLoaded: resolved === "vcamp_robot" || keepReady,
      modelError: null,
      characterDescriptors: nextDescriptors,
      characterDescriptorsOwnerId: resolved,
      characterLoadStatus: resolved === "vcamp_robot" || keepReady ? "ready" : "loading",
      characterLoadError: null
    });
  },
  setDefaultCharacterId: (id) => {
    const resolved = getCharacterById(id).id;
    try {
      localStorage.setItem(CHAR_DEFAULT_KEY, resolved);
    } catch {
    }
    void localDataService.saveItem("vcamp_character_prefs", {
      selectedCharacterId: get().selectedCharacterId,
      defaultCharacterId: resolved,
      characterSettings: get().characterSettings,
      companionNickname: get().companionNickname
    });
    set({ defaultCharacterId: resolved });
  },
  updateCharacterSettings: (id, patch) => {
    const current = get().characterSettings[id] || { ...DEFAULT_CHARACTER_SETTINGS };
    const updated = { ...current, ...patch };
    const nextMap = { ...get().characterSettings, [id]: updated };
    try {
      localStorage.setItem(CHAR_SETTINGS_KEY, JSON.stringify(nextMap));
    } catch {
    }
    void localDataService.saveItem("vcamp_character_prefs", {
      selectedCharacterId: get().selectedCharacterId,
      defaultCharacterId: get().defaultCharacterId,
      characterSettings: nextMap,
      companionNickname: get().companionNickname
    });
    if (id === get().selectedCharacterId && typeof patch.animationSpeed === "number") {
      animationController.setPlaybackSpeed(patch.animationSpeed);
    }
    set({ characterSettings: nextMap });
  },
  resetCharacterSettings: (id) => {
    const nextMap = { ...get().characterSettings, [id]: { ...DEFAULT_CHARACTER_SETTINGS } };
    try {
      localStorage.setItem(CHAR_SETTINGS_KEY, JSON.stringify(nextMap));
    } catch {
    }
    void localDataService.saveItem("vcamp_character_prefs", {
      selectedCharacterId: get().selectedCharacterId,
      defaultCharacterId: get().defaultCharacterId,
      characterSettings: nextMap,
      companionNickname: get().companionNickname
    });
    if (id === get().selectedCharacterId) {
      animationController.reset("studio");
    }
    set({ characterSettings: nextMap });
  },
  setCharacterDescriptors: (characterDescriptors, ownerCharacterId) => {
    const activeId = get().selectedCharacterId;
    if (ownerCharacterId && ownerCharacterId !== activeId) {
      return;
    }
    const cloned = characterDescriptors.map((d) => ({ ...d }));
    animationController.setDescriptors(cloned);
    set({
      characterDescriptors: cloned,
      characterDescriptorsOwnerId: ownerCharacterId ?? activeId
    });
  },
  setCharacterLoadStatus: (characterLoadStatus, characterLoadError = null) => set({
    characterLoadStatus,
    characterLoadError,
    hasModelLoaded: characterLoadStatus === "ready",
    modelError: characterLoadError
  }),
  hydrateDesktopPersistence: async () => {
    try {
      localStorage.removeItem("vcamp_groq_api_key");
    } catch {
    }
    const aiCfg = await localDataService.loadItem("vcamp_ai_config", null);
    if (aiCfg) {
      set({
        aiModel: aiCfg.aiModel ?? get().aiModel,
        systemPrompt: aiCfg.systemPrompt ?? get().systemPrompt,
        autoSpeak: typeof aiCfg.autoSpeak === "boolean" ? aiCfg.autoSpeak : get().autoSpeak,
        speechVoice: aiCfg.speechVoice ?? get().speechVoice
      });
    }
    const charPrefs = await localDataService.loadItem("vcamp_character_prefs", null);
    if (charPrefs) {
      const resolvedSelected = charPrefs.selectedCharacterId ? getCharacterById(charPrefs.selectedCharacterId).id : get().selectedCharacterId;
      const resolvedDefault = charPrefs.defaultCharacterId ? getCharacterById(charPrefs.defaultCharacterId).id : get().defaultCharacterId;
      const mergedSettings = charPrefs.characterSettings || get().characterSettings;
      if (mergedSettings[resolvedSelected]?.animationSpeed) {
        animationController.setPlaybackSpeed(mergedSettings[resolvedSelected].animationSpeed);
      }
      const hydratedDescriptors = getCharacterById(resolvedSelected).kind === "procedural" ? getProceduralActionDescriptors(resolvedSelected) : get().characterDescriptorsOwnerId === resolvedSelected ? get().characterDescriptors : [];
      animationController.setDescriptors(hydratedDescriptors);
      set({
        companionNickname: charPrefs.companionNickname && charPrefs.companionNickname.trim().length >= 2 ? charPrefs.companionNickname.trim() : get().companionNickname,
        selectedCharacterId: resolvedSelected,
        defaultCharacterId: resolvedDefault,
        characterSettings: mergedSettings,
        characterDescriptors: hydratedDescriptors,
        characterDescriptorsOwnerId: resolvedSelected,
        hasCustomModel: resolvedSelected !== "vcamp_robot",
        hasModelLoaded: resolvedSelected === "vcamp_robot"
      });
    }
  }
}));

// Vdart-comp/desktop/src/stores/desktopStore.ts
var SETTINGS_KEY = "vcamp_desktop_companion_settings";
var DEFAULT_DESKTOP_SETTINGS = {
  alwaysOnTop: true,
  passiveClickThrough: false,
  startWithWindows: false,
  startMinimized: false,
  autonomousEnabled: true,
  behaviorFrequency: 5,
  walkSpeed: 110,
  runSpeed: 260,
  jumpHeight: 130,
  animationSpeed: 1,
  windowDetectionEnabled: true,
  windowInteractionEnabled: true,
  multiMonitorBehavior: "current_monitor",
  selectedMonitorName: null,
  interactionBehavior: "chat"
};
function loadPersistedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_DESKTOP_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
  }
  return { ...DEFAULT_DESKTOP_SETTINGS };
}
function persistSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
  }
  void localDataService.saveItem(SETTINGS_KEY, settings);
}
var initialSettings = loadPersistedSettings();
var useDesktopStore = create((set, get) => ({
  isCompanionVisible: true,
  isAnimationPaused: false,
  settings: initialSettings,
  availableMonitors: [],
  detectedWindows: [],
  activePlatforms: [],
  physics: {
    x: 24,
    y: 650,
    vx: 0,
    vy: 0,
    state: "IDLE",
    facingDirection: 1,
    onGround: true,
    standingPlatformHwnd: null,
    standingPlatformTitle: null
  },
  setCompanionVisible: (isCompanionVisible) => set({ isCompanionVisible }),
  setAnimationPaused: (isAnimationPaused) => set({ isAnimationPaused }),
  updateSettings: (patch) => {
    const merged = {
      ...get().settings,
      ...patch,
      behaviorFrequency: Math.max(1, Math.min(10, patch.behaviorFrequency ?? get().settings.behaviorFrequency)),
      walkSpeed: Math.max(40, Math.min(260, patch.walkSpeed ?? get().settings.walkSpeed)),
      runSpeed: Math.max(140, Math.min(500, patch.runSpeed ?? get().settings.runSpeed)),
      jumpHeight: Math.max(50, Math.min(260, patch.jumpHeight ?? get().settings.jumpHeight)),
      animationSpeed: Math.max(0.5, Math.min(2, patch.animationSpeed ?? get().settings.animationSpeed))
    };
    persistSettings(merged);
    set({ settings: merged });
  },
  setAvailableMonitors: (availableMonitors) => set({ availableMonitors }),
  setDetectedWindows: (detectedWindows) => set({ detectedWindows }),
  setActivePlatforms: (activePlatforms) => set({ activePlatforms }),
  setPhysicsSnapshot: (physics) => set({ physics }),
  hydrateDesktopSettings: async () => {
    const saved = await localDataService.loadItem(
      SETTINGS_KEY,
      null
    );
    if (saved) {
      const merged = { ...get().settings, ...saved };
      set({ settings: merged });
    }
  }
}));

// Vdart-comp/desktop/src/services/companionMovementController.ts
var POSITION_STORAGE_KEY = "vcamp_last_position";
var CompanionMovementController = class {
  physics;
  rafId = null;
  lastFrameMs = 0;
  isPaused = false;
  isHidden = false;
  isStarted = false;
  bounds = { x: 0, y: 0, width: 1920, height: 1080, groundY: 780 };
  lastSentX = -9999;
  lastSentY = -9999;
  lastUiSyncMs = 0;
  ipcInFlight = false;
  unsubWindowDetector = null;
  unsubPhysics = null;
  unsubDesktopStore = null;
  monitorPollTimer = null;
  idleActionTimer = null;
  constructor(engine = companionPhysicsEngine) {
    this.physics = engine;
  }
  async initialize() {
    if (this.isStarted) return;
    this.isStarted = true;
    this.applySettingsFromStore();
    await this.refreshDisplayBounds();
    await this.restoreInitialPosition();
    this.unsubPhysics = this.physics.onEvent((evt) => {
      if (evt.type === "jumped") {
        animationController.trigger("JUMP", { source: "movement", force: true });
      } else if (evt.type === "landed") {
        const st = evt.snapshot.state;
        if (st === "WALKING") {
          animationController.trigger("WALK", { source: "movement", force: true });
        } else if (st === "RUNNING") {
          animationController.trigger("RUN", { source: "movement", force: true });
        } else {
          animationController.returnToIdle("movement");
        }
      } else if (evt.type === "bounced") {
        useCompanionStore.getState().setMovementDirection(evt.snapshot.facingDirection);
      }
    });
    this.unsubWindowDetector = desktopWindowDetector.subscribe((evt) => {
      const store = useDesktopStore.getState();
      store.setDetectedWindows(evt.windows);
      const { width, height } = this.physics.getCompanionSize();
      const platforms = windowPlatformManager.updatePlatforms(evt.windows, this.bounds, width, height);
      store.setActivePlatforms(platforms);
    });
    this.unsubDesktopStore = useDesktopStore.subscribe((state, prev) => {
      if (state.settings !== prev.settings) {
        this.applySettingsFromStore();
        if (state.settings.multiMonitorBehavior !== prev.settings.multiMonitorBehavior || state.settings.selectedMonitorName !== prev.settings.selectedMonitorName) {
          void this.refreshDisplayBounds();
        }
        this.syncWindowDetectorLifecycle();
      }
      if (state.isCompanionVisible !== prev.isCompanionVisible) {
        this.isHidden = !state.isCompanionVisible;
        this.syncLoopLifecycle();
      }
      if (state.isAnimationPaused !== prev.isAnimationPaused) {
        this.isPaused = state.isAnimationPaused;
        this.syncLoopLifecycle();
      }
    });
    this.syncWindowDetectorLifecycle();
    this.monitorPollTimer = setInterval(() => {
      if (!this.isHidden) {
        void this.refreshDisplayBounds();
      }
    }, 5e3);
    this.startLoop();
  }
  applySettingsFromStore() {
    const { settings } = useDesktopStore.getState();
    this.physics.setConfig({
      walkSpeed: settings.walkSpeed,
      runSpeed: settings.runSpeed,
      jumpHeight: settings.jumpHeight,
      windowInteractionEnabled: settings.windowInteractionEnabled
    });
    animationController.setPlaybackSpeed(settings.animationSpeed);
  }
  syncWindowDetectorLifecycle() {
    const { settings, isCompanionVisible, isAnimationPaused } = useDesktopStore.getState();
    if (isCompanionVisible && !isAnimationPaused && settings.windowDetectionEnabled) {
      desktopWindowDetector.start();
    } else {
      desktopWindowDetector.stop();
    }
  }
  syncLoopLifecycle() {
    this.syncWindowDetectorLifecycle();
    if (this.isHidden || this.isPaused) {
      this.stopLoop();
      if (this.isPaused) {
        this.physics.stopSmooth();
      }
    } else {
      this.startLoop();
    }
  }
  async refreshDisplayBounds() {
    const compH = this.physics.getCompanionSize().height;
    const taskbar = 48;
    const margin = 20;
    if (!isDesktopApp()) {
      const w = typeof window !== "undefined" ? window.screen?.width || window.innerWidth || 1920 : 1920;
      const h = typeof window !== "undefined" ? window.screen?.height || window.innerHeight || 1080 : 1080;
      this.bounds = { x: 0, y: 0, width: w, height: h, groundY: Math.max(80, h - compH - taskbar - margin) };
      return;
    }
    try {
      const monitors = await invokeDesktopCommand("get_available_monitors", void 0, []);
      useDesktopStore.getState().setAvailableMonitors(monitors);
      const { multiMonitorBehavior, selectedMonitorName } = useDesktopStore.getState().settings;
      if (multiMonitorBehavior === "entire_desktop" && monitors.length > 0) {
        const vBounds = await invokeDesktopCommand("get_virtual_desktop_bounds");
        this.bounds = {
          x: vBounds.min_x,
          y: vBounds.min_y,
          width: vBounds.total_width,
          height: vBounds.total_height,
          groundY: vBounds.min_y + vBounds.total_height - compH - taskbar - margin
        };
      } else if (multiMonitorBehavior === "selected_monitor" && monitors.length > 0) {
        const chosen = monitors.find((m) => m.name && m.name === selectedMonitorName) || monitors.find((m) => m.is_primary) || monitors[0];
        if (selectedMonitorName && chosen.name !== selectedMonitorName) {
          useDesktopStore.getState().updateSettings({ selectedMonitorName: chosen.name ?? null });
        }
        this.bounds = {
          x: chosen.x,
          y: chosen.y,
          width: chosen.width,
          height: chosen.height,
          groundY: chosen.y + chosen.height - compH - taskbar - margin
        };
      } else {
        const mon = await invokeDesktopCommand(
          "get_desktop_bounds"
        );
        this.bounds = {
          x: mon.x,
          y: mon.y,
          width: mon.width,
          height: mon.height,
          groundY: mon.y + mon.height - compH - taskbar - margin
        };
      }
      const snap = this.physics.getSnapshot();
      const clampedX = Math.max(
        this.bounds.x + 8,
        Math.min(snap.x, this.bounds.x + this.bounds.width - this.physics.getCompanionSize().width - 8)
      );
      const clampedY = Math.max(this.bounds.y + 8, Math.min(snap.y, this.bounds.groundY));
      if (clampedX !== snap.x || clampedY !== snap.y) {
        this.physics.setPosition(clampedX, clampedY);
        await this.applyNativePosition(clampedX, clampedY, true);
      }
    } catch {
    }
  }
  async restoreInitialPosition() {
    let targetX = this.bounds.x + 24;
    let targetY = this.bounds.groundY;
    try {
      const saved = localStorage.getItem(POSITION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === "number" && typeof parsed.y === "number") {
          targetX = Math.max(
            this.bounds.x + 8,
            Math.min(parsed.x, this.bounds.x + this.bounds.width - 180)
          );
          targetY = Math.max(this.bounds.y + 8, Math.min(parsed.y, this.bounds.groundY));
        }
      } else if (isDesktopApp()) {
        const [wx, wy] = await invokeDesktopCommand("get_window_position", void 0, [24, 700]);
        targetX = wx;
        targetY = Math.min(wy, this.bounds.groundY);
      }
    } catch {
    }
    this.physics.setPosition(targetX, targetY, true);
    useDesktopStore.getState().setPhysicsSnapshot(this.physics.getSnapshot());
    await this.applyNativePosition(targetX, targetY, true);
  }
  startLoop() {
    if (this.rafId !== null || typeof requestAnimationFrame === "undefined") return;
    this.lastFrameMs = performance.now();
    const tick = (now) => {
      if (this.isHidden || this.isPaused) {
        this.rafId = null;
        return;
      }
      const rawDt = (now - this.lastFrameMs) / 1e3;
      this.lastFrameMs = now;
      const prevState = this.physics.getSnapshot().state;
      const snap = this.physics.step(rawDt, this.bounds, windowPlatformManager);
      if (snap.state !== prevState) {
        this.syncAnimationToPhysicsState(snap.state);
      }
      useCompanionStore.getState().setMovementDirection(snap.facingDirection);
      useCompanionStore.getState().setJumpState({
        isJumping: snap.state === "JUMPING" || snap.state === "FALLING",
        progress: snap.onGround ? 0 : 0.5
      });
      const movedEnough = Math.abs(snap.x - this.lastSentX) >= 0.6 || Math.abs(snap.y - this.lastSentY) >= 0.6;
      if (movedEnough) {
        void this.applyNativePosition(snap.x, snap.y);
      }
      if (now - this.lastUiSyncMs >= 80 || snap.state !== prevState) {
        this.lastUiSyncMs = now;
        useDesktopStore.getState().setPhysicsSnapshot(snap);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
  stopLoop() {
    if (this.rafId !== null && typeof cancelAnimationFrame !== "undefined") {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
  syncAnimationToPhysicsState(state) {
    const store = useCompanionStore.getState();
    const { settings } = useDesktopStore.getState();
    switch (state) {
      case "WALKING":
        animationController.setPlaybackSpeed(settings.animationSpeed * (settings.walkSpeed / 110));
        animationController.trigger("WALK", { source: "movement", force: true, loopOverride: "loop" });
        store.setCentralState("WALKING");
        break;
      case "RUNNING":
        animationController.setPlaybackSpeed(settings.animationSpeed * (settings.runSpeed / 250));
        animationController.trigger("RUN", { source: "movement", force: true, loopOverride: "loop" });
        store.setCentralState("RUNNING");
        break;
      case "JUMPING":
      case "FALLING":
        animationController.setPlaybackSpeed(settings.animationSpeed);
        animationController.trigger("JUMP", { source: "movement", force: true, loopOverride: "once" });
        store.setCentralState("PLAYING");
        break;
      case "LANDING":
      case "IDLE":
        animationController.setPlaybackSpeed(settings.animationSpeed);
        if (animationController.getState().source === "movement") {
          animationController.returnToIdle("movement");
        }
        store.setCentralState("IDLE");
        break;
      case "DANCING":
        animationController.playAction("dance", { source: "movement", force: true });
        break;
      case "TALKING":
        animationController.playAction("talkGesture", { source: "movement", force: true });
        break;
      case "INTERACTING":
        animationController.playAction("wave", { source: "movement", force: true });
        break;
    }
  }
  async applyNativePosition(x, y, force = false) {
    if (!force && this.ipcInFlight) return;
    const rx = Math.round(x);
    const ry = Math.round(y);
    this.lastSentX = rx;
    this.lastSentY = ry;
    if (!isDesktopApp()) {
      try {
        localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify({ x: rx, y: ry }));
      } catch {
      }
      return;
    }
    this.ipcInFlight = true;
    try {
      await invokeDesktopCommand("set_window_position", { x: rx, y: ry });
    } catch {
    } finally {
      this.ipcInFlight = false;
    }
  }
  syncDraggedPosition(x, y) {
    this.physics.setPosition(x, y, true);
    this.lastSentX = Math.round(x);
    this.lastSentY = Math.round(y);
    useDesktopStore.getState().setPhysicsSnapshot(this.physics.getSnapshot());
    try {
      localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify({ x: this.lastSentX, y: this.lastSentY }));
    } catch {
    }
  }
  updateCompanionDimensions(width, height) {
    this.physics.setCompanionSize(width, height);
  }
  // --- Public Action Controls (16 Actions + Helpers) ---
  ensureActive() {
    if (this.idleActionTimer) {
      clearTimeout(this.idleActionTimer);
      this.idleActionTimer = null;
    }
    if (useDesktopStore.getState().isAnimationPaused) {
      useDesktopStore.getState().setAnimationPaused(false);
    }
  }
  walkLeft() {
    this.ensureActive();
    this.physics.walk(-1, true);
    this.syncAnimationToPhysicsState("WALKING");
  }
  walkRight() {
    this.ensureActive();
    this.physics.walk(1, true);
    this.syncAnimationToPhysicsState("WALKING");
  }
  runLeft() {
    this.ensureActive();
    this.physics.run(-1, true);
    this.syncAnimationToPhysicsState("RUNNING");
  }
  runRight() {
    this.ensureActive();
    this.physics.run(1, true);
    this.syncAnimationToPhysicsState("RUNNING");
  }
  jump() {
    this.ensureActive();
    this.physics.jump(0);
  }
  jumpLeft() {
    this.ensureActive();
    this.physics.jump(-1, false);
  }
  jumpRight() {
    this.ensureActive();
    this.physics.jump(1, false);
  }
  runAround() {
    this.ensureActive();
    const dir = Math.random() > 0.5 ? 1 : -1;
    this.physics.run(dir, true);
    this.syncAnimationToPhysicsState("RUNNING");
  }
  walkAcrossScreen() {
    this.ensureActive();
    const snap = this.physics.getSnapshot();
    const midX = this.bounds.x + this.bounds.width / 2;
    const dir = snap.x >= midX ? -1 : 1;
    this.physics.walk(dir, true);
    this.syncAnimationToPhysicsState("WALKING");
  }
  runAcrossScreen() {
    this.ensureActive();
    const snap = this.physics.getSnapshot();
    const midX = this.bounds.x + this.bounds.width / 2;
    const dir = snap.x >= midX ? -1 : 1;
    this.physics.run(dir, true);
    this.syncAnimationToPhysicsState("RUNNING");
  }
  jumpForward() {
    this.ensureActive();
    const store = useCompanionStore.getState();
    store.setRobotZ(Math.min(0.85, (store.robotZ || 0) + 0.45));
    this.physics.jump(0);
  }
  jumpBackward() {
    this.ensureActive();
    const store = useCompanionStore.getState();
    store.setRobotZ(Math.max(-1.5, (store.robotZ || 0) - 0.45));
    this.physics.jump(0);
  }
  talkOnly() {
    this.ensureActive();
    this.physics.setExpressiveState("TALKING");
    animationController.playAction("talk", { source: "studio", force: true });
    this.idleActionTimer = setTimeout(() => this.idle(), 4200);
  }
  talkGesture() {
    this.ensureActive();
    this.physics.setExpressiveState("TALKING");
    animationController.playAction("talkGesture", { source: "studio", force: true });
    this.idleActionTimer = setTimeout(() => this.idle(), 4200);
  }
  knockdown() {
    this.ensureActive();
    this.physics.setExpressiveState("INTERACTING");
    animationController.playAction("knockdown", { source: "studio", force: true });
    this.idleActionTimer = setTimeout(() => this.idle(), 4200);
  }
  jumpRunning() {
    this.ensureActive();
    this.physics.jump(this.physics.getSnapshot().facingDirection, true);
    animationController.playAction("jumpRunning", { source: "movement", force: true });
  }
  moveUp() {
    this.ensureActive();
    const snap = this.physics.getSnapshot();
    const { width } = this.physics.getCompanionSize();
    const targetPlat = windowPlatformManager.findNearbyTargetPlatform(
      snap.x + width / 2,
      snap.y + this.physics.getCompanionSize().height,
      snap.standingPlatformHwnd,
      useDesktopStore.getState().settings.jumpHeight * 1.4
    );
    if (targetPlat && targetPlat.topY < snap.y + this.physics.getCompanionSize().height - 20) {
      const platCenter = (targetPlat.left + targetPlat.right) / 2;
      const dir = platCenter >= snap.x + width / 2 ? 1 : -1;
      this.physics.jump(dir, false);
    } else {
      this.physics.moveVertical(-1);
    }
  }
  moveDown() {
    this.ensureActive();
    this.physics.moveVertical(1);
  }
  dance() {
    this.ensureActive();
    this.physics.setExpressiveState("DANCING");
    animationController.playAction("dance", { source: "studio", force: true });
    this.idleActionTimer = setTimeout(() => this.idle(), 4500);
  }
  wave() {
    this.ensureActive();
    this.physics.setExpressiveState("INTERACTING");
    animationController.playAction("wave", { source: "studio", force: true });
    this.idleActionTimer = setTimeout(() => this.idle(), 3600);
  }
  laugh() {
    this.ensureActive();
    this.physics.setExpressiveState("INTERACTING");
    animationController.playAction("laugh", { source: "studio", force: true });
    this.idleActionTimer = setTimeout(() => this.idle(), 4400);
  }
  talk() {
    this.ensureActive();
    this.physics.setExpressiveState("TALKING");
    animationController.playAction("talkGesture", { source: "studio", force: true });
    this.idleActionTimer = setTimeout(() => this.idle(), 4200);
  }
  idle() {
    if (this.idleActionTimer) {
      clearTimeout(this.idleActionTimer);
      this.idleActionTimer = null;
    }
    this.physics.setExpressiveState("IDLE");
    animationController.returnToIdle("studio");
    useCompanionStore.getState().setCentralState("IDLE");
    useDesktopStore.getState().setPhysicsSnapshot(this.physics.getSnapshot());
  }
  stop() {
    if (this.idleActionTimer) {
      clearTimeout(this.idleActionTimer);
      this.idleActionTimer = null;
    }
    this.physics.stopSmooth();
    animationController.stop("studio");
    useCompanionStore.getState().setCentralState("IDLE");
    useDesktopStore.getState().setPhysicsSnapshot(this.physics.getSnapshot());
  }
  jumpTowardNearestWindow() {
    const snap = this.physics.getSnapshot();
    const { width, height } = this.physics.getCompanionSize();
    const target = windowPlatformManager.findNearbyTargetPlatform(
      snap.x + width / 2,
      snap.y + height,
      snap.standingPlatformHwnd,
      useDesktopStore.getState().settings.jumpHeight
    );
    if (!target) return false;
    const platCenter = (target.left + target.right) / 2;
    const dir = platCenter >= snap.x + width / 2 ? 1 : -1;
    this.physics.jump(dir, true);
    return true;
  }
  getState() {
    return this.physics.getSnapshot().state;
  }
  getDirection() {
    return this.physics.getSnapshot().facingDirection;
  }
  getPosition() {
    const s = this.physics.getSnapshot();
    return { x: Math.round(s.x), y: Math.round(s.y) };
  }
  returnHome() {
    this.ensureActive();
    this.physics.setPosition(this.bounds.x + 24, this.bounds.groundY, true);
    void this.applyNativePosition(this.bounds.x + 24, this.bounds.groundY, true);
    this.wave();
  }
  dispose() {
    this.stopLoop();
    if (this.idleActionTimer) clearTimeout(this.idleActionTimer);
    if (this.monitorPollTimer) clearInterval(this.monitorPollTimer);
    this.unsubWindowDetector?.();
    this.unsubPhysics?.();
    this.unsubDesktopStore?.();
    desktopWindowDetector.clear();
    this.isStarted = false;
  }
};
var companionMovementController = new CompanionMovementController();

// Vdart-comp/desktop/src/services/autonomousBehaviorEngine.ts
var AutonomousBehaviorEngine = class {
  timer = null;
  stopMoveTimer = null;
  running = false;
  unsubDesktop = null;
  start() {
    if (this.unsubDesktop) return;
    this.unsubDesktop = useDesktopStore.subscribe((state, prev) => {
      const shouldRun = state.settings.autonomousEnabled && state.isCompanionVisible && !state.isAnimationPaused;
      const wasRunning = prev.settings.autonomousEnabled && prev.isCompanionVisible && !prev.isAnimationPaused;
      if (shouldRun && !wasRunning) {
        this.resume();
      } else if (!shouldRun && wasRunning) {
        this.pause();
      } else if (state.settings.behaviorFrequency !== prev.settings.behaviorFrequency && shouldRun) {
        this.scheduleNext();
      }
    });
    const st = useDesktopStore.getState();
    if (st.settings.autonomousEnabled && st.isCompanionVisible && !st.isAnimationPaused) {
      this.scheduleNext();
    }
  }
  pause() {
    this.running = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.stopMoveTimer) {
      clearTimeout(this.stopMoveTimer);
      this.stopMoveTimer = null;
    }
  }
  resume() {
    const st = useDesktopStore.getState();
    if (!this.running && st.settings.autonomousEnabled && st.isCompanionVisible && !st.isAnimationPaused) {
      this.scheduleNext();
    }
  }
  triggerNow(action) {
    this.executeAction(action ?? this.pickAction());
  }
  computeDelayMs(frequencyScale) {
    const clamped = Math.max(1, Math.min(10, frequencyScale));
    const baseMs = 28e3 - (clamped - 1) * 2700;
    const jitter = Math.random() * baseMs * 0.35;
    return Math.max(3e3, Math.round(baseMs - jitter));
  }
  scheduleNext() {
    this.running = true;
    if (this.timer) {
      clearTimeout(this.timer);
    }
    const { behaviorFrequency } = useDesktopStore.getState().settings;
    const delayMs = this.computeDelayMs(behaviorFrequency);
    this.timer = setTimeout(() => {
      const desktopState = useDesktopStore.getState();
      if (!this.running || !desktopState.settings.autonomousEnabled || !desktopState.isCompanionVisible || desktopState.isAnimationPaused) {
        this.running = false;
        return;
      }
      const store = useCompanionStore.getState();
      if (store.isChatOpen || store.isDashboardOpen || store.isSleeping || store.isSpeaking || store.isRecording) {
        this.scheduleNext();
        return;
      }
      this.executeAction(this.pickAction());
    }, delayMs);
  }
  pickAction() {
    const { settings, activePlatforms } = useDesktopStore.getState();
    const pool = [
      { action: "idle", weight: 16 },
      { action: "walk_left", weight: 14 },
      { action: "walk_right", weight: 14 },
      { action: "run_left", weight: 5 },
      { action: "run_right", weight: 5 },
      { action: "jump", weight: 7 },
      { action: "wave", weight: 7 },
      { action: "dance", weight: 6 },
      { action: "laugh", weight: 4 },
      { action: "come_home", weight: 3 }
    ];
    if (settings.windowInteractionEnabled && activePlatforms.length > 0) {
      pool.push({ action: "jump_window", weight: 12 });
    }
    const total = pool.reduce((sum, p) => sum + p.weight, 0);
    let r = Math.random() * total;
    for (const item of pool) {
      r -= item.weight;
      if (r <= 0) return item.action;
    }
    return "idle";
  }
  scheduleTimedStop(ms) {
    if (this.stopMoveTimer) clearTimeout(this.stopMoveTimer);
    this.stopMoveTimer = setTimeout(() => {
      companionMovementController.stop();
    }, ms);
  }
  executeAction(action) {
    try {
      switch (action) {
        case "walk_left":
          companionMovementController.walkLeft();
          this.scheduleTimedStop(2800 + Math.random() * 2400);
          break;
        case "walk_right":
          companionMovementController.walkRight();
          this.scheduleTimedStop(2800 + Math.random() * 2400);
          break;
        case "run_left":
          companionMovementController.runLeft();
          this.scheduleTimedStop(1600 + Math.random() * 1400);
          break;
        case "run_right":
          companionMovementController.runRight();
          this.scheduleTimedStop(1600 + Math.random() * 1400);
          break;
        case "jump":
          companionMovementController.jump();
          break;
        case "jump_window":
          if (!companionMovementController.jumpTowardNearestWindow()) {
            companionMovementController.jump();
          }
          break;
        case "wave":
          companionMovementController.wave();
          break;
        case "dance":
          companionMovementController.dance();
          break;
        case "laugh":
          companionMovementController.laugh();
          break;
        case "come_home":
          companionMovementController.returnHome();
          break;
        case "idle":
        default:
          animationController.returnToIdle("system");
          break;
      }
    } catch (err) {
      console.warn("[AutonomousBehaviorEngine] action error:", err);
    } finally {
      const st = useDesktopStore.getState();
      if (this.running && st.settings.autonomousEnabled && st.isCompanionVisible && !st.isAnimationPaused) {
        this.scheduleNext();
      }
    }
  }
  dispose() {
    this.pause();
    this.unsubDesktop?.();
    this.unsubDesktop = null;
  }
};
var autonomousBehaviorEngine = new AutonomousBehaviorEngine();

// Vdart-comp/desktop/src/hooks/useResponsiveDimensions.ts
var import_react2 = __toESM(require_react(), 1);
function calculateResponsiveDimensions(screenWidth, screenHeight, isChatOpen, isDashboardOpen = false, isQuestionOpen = false, isReminderOpen = false, sizePreset = "medium", options = {}) {
  const sizeMultiplier = sizePreset === "small" ? 0.82 : sizePreset === "large" ? 1.25 : 1;
  const baseHeight = Math.round((55 + screenHeight * (1 / 8)) * sizeMultiplier);
  const minH = sizePreset === "small" ? 140 : sizePreset === "large" ? 210 : 165;
  const maxH = sizePreset === "small" ? 180 : sizePreset === "large" ? 270 : 215;
  const robotHeight = Math.min(maxH, Math.max(minH, baseHeight));
  const robotWidth = Math.round(robotHeight * 0.74);
  const chatWidth = Math.min(430, Math.max(380, Math.round(screenWidth * 0.28)));
  const chatHeight = Math.min(540, Math.max(460, Math.round(screenHeight * 0.48)));
  const questionWidth = Math.min(350, Math.max(300, Math.round(screenWidth * 0.22)));
  const questionHeight = Math.min(340, Math.max(260, Math.round(screenHeight * 0.32)));
  const reminderWidth = Math.min(360, Math.max(320, Math.round(screenWidth * 0.22)));
  const reminderHeight = Math.min(360, Math.max(280, Math.round(screenHeight * 0.32)));
  const topBarHeight = 32;
  const padding = 12;
  const idleWindowWidth = robotWidth + padding;
  const idleWindowHeight = robotHeight + topBarHeight + padding;
  const chatWindowWidth = robotWidth + chatWidth + 20;
  const chatWindowHeight = Math.max(idleWindowHeight, chatHeight + topBarHeight + padding);
  const questionWindowWidth = robotWidth + questionWidth + 20;
  const questionWindowHeight = Math.max(idleWindowHeight, questionHeight + topBarHeight + padding);
  const reminderWindowWidth = robotWidth + reminderWidth + 20;
  const reminderWindowHeight = Math.max(idleWindowHeight, reminderHeight + topBarHeight + padding);
  const dashboardWidth = Math.min(1080, Math.max(860, Math.round(screenWidth * 0.78)));
  const dashboardHeight = Math.min(760, Math.max(580, Math.round(screenHeight * 0.78)));
  let winW = idleWindowWidth;
  let winH = idleWindowHeight;
  let shouldCenter = false;
  if (isDashboardOpen) {
    winW = dashboardWidth;
    winH = dashboardHeight;
    shouldCenter = true;
  } else if (options.isAuthOpen) {
    winW = Math.min(480, Math.max(380, screenWidth - 40));
    winH = Math.min(680, Math.max(520, screenHeight - 60));
    shouldCenter = true;
  } else if (options.isCompanionSettingsOpen) {
    winW = Math.min(430, Math.max(380, screenWidth - 40));
    winH = Math.min(640, Math.max(520, screenHeight - 60));
    shouldCenter = true;
  } else if (options.isCloseModalOpen) {
    winW = Math.max(idleWindowWidth, 340);
    winH = Math.max(idleWindowHeight, 320);
  } else if (options.isMinimalSettingsOpen) {
    winW = Math.min(380, Math.max(340, screenWidth - 40));
    winH = Math.min(540, Math.max(440, screenHeight - 60));
    shouldCenter = true;
  } else if (options.isActionPanelOpen) {
    winW = robotWidth + 376;
    winH = Math.max(idleWindowHeight, 425);
  } else if (isChatOpen) {
    winW = chatWindowWidth;
    winH = chatWindowHeight;
  } else if (options.isRemindersOpen || options.isContextMenuOpen) {
    winW = Math.max(idleWindowWidth, 250);
    winH = Math.max(idleWindowHeight, 380);
  } else if (isReminderOpen) {
    winW = reminderWindowWidth;
    winH = reminderWindowHeight;
  } else if (isQuestionOpen) {
    winW = questionWindowWidth;
    winH = questionWindowHeight;
  } else if (options.isUpdateBannerOpen) {
    winW = Math.max(idleWindowWidth, 320);
    winH = Math.max(idleWindowHeight + 92, 340);
  }
  return {
    robotWidth,
    robotHeight,
    chatWidth,
    chatHeight,
    questionWidth,
    questionHeight,
    reminderWidth,
    reminderHeight,
    windowWidth: winW,
    windowHeight: winH,
    shouldCenter,
    scaleFactor: robotHeight / 270,
    robotSize: sizePreset
  };
}
function useResponsiveDimensions(isChatOpen, isDashboardOpen = false, isQuestionOpen = false, isReminderOpen = false, options = {}) {
  const { robotSize } = useCompanionStore();
  const isAuthOpen = Boolean(options.isAuthOpen);
  const isMinimalSettingsOpen = Boolean(options.isMinimalSettingsOpen);
  const isCompanionSettingsOpen = Boolean(options.isCompanionSettingsOpen);
  const isActionPanelOpen = Boolean(options.isActionPanelOpen);
  const isCloseModalOpen = Boolean(options.isCloseModalOpen);
  const isContextMenuOpen = Boolean(options.isContextMenuOpen);
  const isRemindersOpen = Boolean(options.isRemindersOpen);
  const isUpdateBannerOpen = Boolean(options.isUpdateBannerOpen);
  const [dimensions, setDimensions] = (0, import_react2.useState)(() => {
    const w = typeof window !== "undefined" ? window.screen?.width || window.innerWidth || 1920 : 1920;
    const h = typeof window !== "undefined" ? window.screen?.height || window.innerHeight || 1080 : 1080;
    return calculateResponsiveDimensions(w, h, isChatOpen, isDashboardOpen, isQuestionOpen, isReminderOpen, robotSize, {
      isAuthOpen,
      isMinimalSettingsOpen,
      isCompanionSettingsOpen,
      isActionPanelOpen,
      isCloseModalOpen,
      isContextMenuOpen,
      isRemindersOpen,
      isUpdateBannerOpen
    });
  });
  const updateDimensions = (0, import_react2.useCallback)(() => {
    const w = typeof window !== "undefined" ? window.screen?.width || window.innerWidth || 1920 : 1920;
    const h = typeof window !== "undefined" ? window.screen?.height || window.innerHeight || 1080 : 1080;
    const newDims = calculateResponsiveDimensions(w, h, isChatOpen, isDashboardOpen, isQuestionOpen, isReminderOpen, robotSize, {
      isAuthOpen,
      isMinimalSettingsOpen,
      isCompanionSettingsOpen,
      isActionPanelOpen,
      isCloseModalOpen,
      isContextMenuOpen,
      isRemindersOpen,
      isUpdateBannerOpen
    });
    setDimensions(newDims);
    if (isDesktopApp()) {
      void invokeDesktopCommand("update_window_layout", {
        width: newDims.windowWidth,
        height: newDims.windowHeight,
        center: newDims.shouldCenter
      }).catch(() => {
      });
    }
  }, [
    isChatOpen,
    isDashboardOpen,
    isQuestionOpen,
    isReminderOpen,
    robotSize,
    isAuthOpen,
    isMinimalSettingsOpen,
    isCompanionSettingsOpen,
    isActionPanelOpen,
    isCloseModalOpen,
    isContextMenuOpen,
    isRemindersOpen,
    isUpdateBannerOpen
  ]);
  (0, import_react2.useLayoutEffect)(() => {
    updateDimensions();
  }, [updateDimensions]);
  (0, import_react2.useEffect)(() => {
    const handleResize = () => {
      updateDimensions();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [updateDimensions]);
  return dimensions;
}
export {
  CompanionPhysicsEngine,
  DEFAULT_DESKTOP_SETTINGS,
  DEFAULT_PHYSICS_CONFIG,
  DesktopWindowDetector,
  WindowPlatformManager,
  animationController,
  autonomousBehaviorEngine,
  calculateResponsiveDimensions,
  companionPhysicsEngine,
  desktopWindowDetector,
  playAction,
  useDesktopStore,
  useResponsiveDimensions,
  windowPlatformManager
};
/*! Bundled license information:

react/cjs/react.development.js:
  (**
   * @license React
   * react.development.js
   *
   * Copyright (c) Facebook, Inc. and its affiliates.
   *
   * This source code is licensed under the MIT license found in the
   * LICENSE file in the root directory of this source tree.
   *)
*/
