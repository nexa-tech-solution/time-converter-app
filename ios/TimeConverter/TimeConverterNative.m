#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(TimeConverterNative, NSObject)

RCT_EXTERN_METHOD(save:(NSString *)state)
RCT_EXTERN_METHOD(requestReview)
RCT_EXTERN_METHOD(readOldData:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject)
RCT_EXTERN_METHOD(scheduleReminder:(double)at
                  title:(NSString *)title
                  body:(NSString *)body
                  resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject)

@end
