type NamesByHolder = Readonly<Record<string, string>>;

const EDITIONS: Readonly<Record<string, NamesByHolder>> = {
	ES2022: { Intl: "Segmenter" },
	ES2023: {
		"Array.prototype": "toReversed toSorted toSpliced with",
		"Intl.NumberFormat.prototype": "formatRange formatRangeToParts",
		"Intl.PluralRules.prototype": "selectRange",
		"TypedArray.prototype": "toReversed toSorted with",
	},
	ES2024: {
		"ArrayBuffer.prototype": `
			detached maxByteLength resizable resize transfer transferToFixedLength`,
		Atomics: "waitAsync",
		Map: "groupBy",
		Object: "groupBy",
		Promise: "withResolvers",
		"RegExp.prototype": "unicodeSets",
		"String.prototype": "isWellFormed toWellFormed",
	},
	ES2025: {
		globalThis: "Float16Array Iterator",
		"DataView.prototype": "getFloat16 setFloat16",
		Intl: "DurationFormat",
		Iterator: "from",
		"Iterator.prototype": `
			drop every filter find flatMap forEach map reduce some take toArray`,
		Math: "f16round",
		Promise: "try",
		RegExp: "escape",
		"Set.prototype": `
			difference intersection isDisjointFrom isSubsetOf isSupersetOf
			symmetricDifference union`,
	},
	ES2026: {
		Array: "fromAsync",
		Error: "isError",
		"Intl.Locale.prototype": `
			firstDayOfWeek getCalendars getCollations getHourCycles
			getNumberingSystems getTextInfo getTimeZones getWeekInfo variants`,
		Iterator: "concat",
		JSON: "isRawJSON rawJSON",
		"Map.prototype": "getOrInsert getOrInsertComputed",
		Math: "sumPrecise",
		Uint8Array: "fromBase64 fromHex",
		"Uint8Array.prototype": "setFromBase64 setFromHex toBase64 toHex",
		"WeakMap.prototype": "getOrInsert getOrInsertComputed",
	},
	ES2027: {
		globalThis: "AsyncDisposableStack DisposableStack SuppressedError Temporal",
		"AsyncIterator.prototype": "Symbol.asyncDispose",
		Atomics: "pause",
		"Date.prototype": "toTemporalInstant",
		Iterator: "zip zipKeyed",
		"Iterator.prototype": "Symbol.dispose includes join",
	},
	proposals: { Error: "captureStackTrace" },
	"web platform": {
		globalThis: `
			AudioData AudioDecoder AudioEncoder CSSCounterStyleRule
			CSSFontFeatureValuesRule CSSImageValue CSSKeywordValue CSSMathClamp
			CSSMathInvert CSSMathMax CSSMathMin CSSMathNegate CSSMathProduct
			CSSMathSum CSSMathValue CSSMatrixComponent CSSNestedDeclarations
			CSSNumericArray CSSNumericValue CSSPerspective CSSPositionTryDescriptors
			CSSPositionTryRule CSSPropertyRule CSSRotate CSSScale CSSScopeRule CSSSkew
			CSSSkewX CSSSkewY CSSStartingStyleRule CSSStyleValue CSSTransformComponent
			CSSTransformValue CSSTranslate CSSUnitValue CSSUnparsedValue
			CSSVariableReferenceValue CSSViewTransitionRule CaretPosition
			ClipboardItem CloseWatcher CommandEvent
			ContentVisibilityAutoStateChangeEvent CookieChangeEvent CookieStore
			CustomStateSet DeviceMotionEvent DeviceOrientationEvent EncodedAudioChunk
			EncodedVideoChunk EventCounts FileSystemWritableFileStream
			FragmentDirective GPU GPUAdapter GPUAdapterInfo GPUBindGroup
			GPUBindGroupLayout GPUBuffer GPUBufferUsage GPUCanvasContext GPUColorWrite
			GPUCommandBuffer GPUCommandEncoder GPUCompilationInfo
			GPUCompilationMessage GPUComputePassEncoder GPUComputePipeline GPUDevice
			GPUDeviceLostInfo GPUError GPUExternalTexture GPUInternalError GPUMapMode
			GPUOutOfMemoryError GPUPipelineError GPUPipelineLayout GPUQuerySet
			GPUQueue GPURenderBundle GPURenderBundleEncoder GPURenderPassEncoder
			GPURenderPipeline GPUSampler GPUShaderModule GPUShaderStage
			GPUSupportedFeatures GPUSupportedLimits GPUTexture GPUTextureUsage
			GPUTextureView GPUUncapturedErrorEvent GPUValidationError
			GamepadHapticActuator Highlight HighlightRegistry IDBRecord IdleDeadline
			ImageDecoder ImageTrack ImageTrackList LargestContentfulPaint MediaSource
			NavigateEvent Navigation NavigationActivation
			NavigationCurrentEntryChangeEvent NavigationDestination
			NavigationHistoryEntry NavigationPrecommitController NavigationTransition
			Notification PageRevealEvent PageSwapEvent PerformanceEventTiming
			PictureInPictureEvent PictureInPictureWindow PushManager PushSubscription
			PushSubscriptionOptions RTCEncodedAudioFrame RTCEncodedVideoFrame RTCError
			RTCErrorEvent RTCIceTransport RTCPeerConnectionIceErrorEvent
			RTCRtpScriptTransform ReadableByteStreamController
			ReadableStreamBYOBReader ReadableStreamBYOBRequest ReportingObserver
			ScrollTimeline SourceBuffer SourceBufferList SpeechRecognitionErrorEvent
			SpeechRecognitionEvent StylePropertyMap StylePropertyMapReadOnly TextEvent
			ToggleEvent TrustedHTML TrustedScript TrustedScriptURL TrustedTypePolicy
			TrustedTypePolicyFactory URLPattern UserActivation VideoColorSpace
			VideoDecoder VideoEncoder VideoFrame ViewTimeline ViewTransition
			ViewTransitionTypeSet WGSLLanguageFeatures WakeLock WakeLockSentinel
			WebTransport WebTransportBidirectionalStream
			WebTransportDatagramDuplexStream WebTransportDatagramsWritable
			WebTransportError WebTransportReceiveStream WebTransportSendGroup
			WebTransportSendStream cancelIdleCallback cookieStore navigation
			requestIdleCallback trustedTypes webkitSpeechRecognition`,
	},
};

export const MISSING_BUILT_INS: readonly string[] = Object.values(
	EDITIONS,
).flatMap((holders) =>
	Object.entries(holders).flatMap(([holder, names]) =>
		names
			.trim()
			.split(/\s+/)
			.map((name) => `${holder} ${name}`),
	),
);
