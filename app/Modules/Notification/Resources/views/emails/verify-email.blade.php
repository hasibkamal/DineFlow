<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="x-apple-disable-message-reformatting">
    <meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>{{ __('Verify your email address') }} - {{ config('app.name') }}</title>
    <!--[if mso]>
    <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
    <![endif]-->
    <style>
        @media only screen and (max-width: 620px) {
            .email-container { width: 100% !important; }
            .email-px { padding-left: 20px !important; padding-right: 20px !important; }
            .email-heading { font-size: 22px !important; }
            .email-button, .email-button td, .email-button a { display: block !important; width: 100% !important; box-sizing: border-box; }
        }
    </style>
</head>
<body style="margin:0; padding:0; width:100%; background-color:#eef1f6; font-family:'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing:antialiased;">
    {{-- Inbox preview text --}}
    <div style="display:none; max-height:0; max-width:0; overflow:hidden; opacity:0; mso-hide:all;">
        {{ __('Confirm your email address to activate your :app account.', ['app' => config('app.name')]) }}
        &#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#eef1f6;">
        <tr>
            <td align="center" style="padding:24px 16px;">
                <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px;">
                    {{-- Card --}}
                    <tr>
                        <td style="background-color:#ffffff; border:1px solid #e3e8f0; border-radius:12px; overflow:hidden; box-shadow:0 2px 10px rgba(13,59,125,0.06);">
                            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                                {{-- Brand bar --}}
                                <tr>
                                    <td style="height:5px; line-height:5px; font-size:0; background-color:#01328a; background-image:linear-gradient(90deg, #01328a 0%, #01328a 70%, #02bdbb 70%, #02bdbb 100%); border-radius:12px 12px 0 0;">&nbsp;</td>
                                </tr>

                                {{-- Logo --}}
                                <tr>
                                    <td align="center" style="padding:20px 40px 18px; border-bottom:1px solid #edf0f5;">
                                        <a href="{{ config('app.url') }}" target="_blank" style="text-decoration:none;">
                                            <img src="{{ $message->embed($logoPath) }}" alt="{{ config('app.name') }}" width="200" height="43" style="display:block; width:200px; max-width:100%; height:auto; border:0;">
                                        </a>
                                    </td>
                                </tr>

                                {{-- Icon + heading --}}
                                <tr>
                                    <td class="email-px" align="center" style="padding:28px 48px 0;">
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                                            <tr>
                                                <td align="center" valign="middle" width="56" height="56" style="width:56px; height:56px; border-radius:28px; background-color:#e8eef8; font-size:26px; line-height:56px; mso-line-height-rule:exactly;">&#9993;&#65039;</td>
                                            </tr>
                                        </table>
                                        <h1 class="email-heading" style="margin:16px 0 0; font-size:24px; line-height:1.25; font-weight:700; letter-spacing:-0.3px; color:#01328a;">
                                            {{ __('Verify your email address') }}
                                        </h1>
                                        <p style="margin:6px 0 0; font-size:14px; line-height:1.5; color:#6b7587;">
                                            {{ __('One quick step to finish setting up your account.') }}
                                        </p>
                                    </td>
                                </tr>

                                {{-- Message --}}
                                <tr>
                                    <td class="email-px" style="padding:24px 48px 0; font-size:15px; line-height:1.7; color:#3d4656;">
                                        <p style="margin:0 0 10px; font-weight:600; color:#0d1f3c;">
                                            {{ __('Hi :name,', ['name' => $name]) }}
                                        </p>
                                        <p style="margin:0;">
                                            {{ __('Thanks for signing up for :app! Please confirm that', ['app' => config('app.name')]) }}
                                            <a href="mailto:{{ $email }}" style="color:#01328a; font-weight:600; text-decoration:none;">{{ $email }}</a>
                                            {{ __('is your email address by clicking the button below.') }}
                                        </p>
                                    </td>
                                </tr>

                                {{-- Button --}}
                                <tr>
                                    <td class="email-px" align="center" style="padding:24px 48px 0;">
                                        <!--[if mso]>
                                        <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="{{ $url }}" style="height:52px; v-text-anchor:middle; width:240px;" arcsize="16%" stroke="f" fillcolor="#037e86">
                                            <w:anchorlock/>
                                            <center style="color:#ffffff; font-family:Arial, sans-serif; font-size:16px; font-weight:bold;">{{ __('Verify Email Address') }}</center>
                                        </v:roundrect>
                                        <![endif]-->
                                        <!--[if !mso]><!-->
                                        <table role="presentation" class="email-button" cellpadding="0" cellspacing="0" border="0">
                                            <tr>
                                                <td align="center" bgcolor="#037e86" style="border-radius:8px; background-color:#037e86; box-shadow:0 4px 12px rgba(3,126,134,0.28);">
                                                    <a href="{{ $url }}" target="_blank" rel="noopener" style="display:inline-block; padding:16px 48px; font-size:16px; font-weight:700; line-height:20px; color:#ffffff; text-decoration:none; border-radius:8px;">
                                                        {{ __('Verify Email Address') }}
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                        <!--<![endif]-->
                                        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:16px;">
                                            <tr>
                                                <td style="padding:6px 14px; border-radius:20px; background-color:#f4f7fb; font-size:12px; line-height:1.4; color:#5b6577;">
                                                    &#9201;&nbsp;{{ __('This link expires in :count minutes.', ['count' => $count]) }}
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>

                                {{-- Security notice --}}
                                <tr>
                                    <td class="email-px" style="padding:28px 48px 32px;">
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#e7fcfb; border-left:4px solid #037e86; border-radius:6px;">
                                            <tr>
                                                <td style="padding:14px 18px; font-size:13px; line-height:1.6; color:#4a4f5c;">
                                                    <strong style="display:block; margin-bottom:2px; color:#0d1f3c;">&#128737;&nbsp;{{ __("Didn't create an account?") }}</strong>
                                                    {{ __('You can safely ignore this email. No account will be activated unless this address is verified.') }}
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>

                                {{-- Fallback link --}}
                                <tr>
                                    <td class="email-px" style="padding:18px 48px 22px; background-color:#f8fafc; border-top:1px solid #edf0f5; border-radius:0 0 12px 12px; font-size:12px; line-height:1.6; color:#6b7587;">
                                        {{ __('Button not working? Copy and paste this link into your browser:') }}<br>
                                        <a href="{{ $url }}" target="_blank" rel="noopener" style="color:#01328a; text-decoration:underline; word-break:break-all;">{{ $url }}</a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    {{-- Footer --}}
                    <tr>
                        <td align="center" style="padding:20px 32px 8px; font-size:12px; line-height:1.7; color:#8a93a3;">
                            {{ __('You received this email because this address was used to register a :app account.', ['app' => config('app.name')]) }}<br>
                            <a href="{{ config('app.url') }}" target="_blank" style="color:#8a93a3; text-decoration:underline;">{{ preg_replace('#^https?://#', '', config('app.url')) }}</a>
                            &nbsp;&middot;&nbsp;
                            &copy; {{ date('Y') }} {{ config('app.name') }}. {{ __('All rights reserved.') }}
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
