'use client'

import * as React from 'react'
import { HugeiconsIcon, type HugeiconsIconProps, type IconSvgElement } from '@hugeicons/react'
import {
  AtSignIcon, BellIcon, BookmarkIcon, BotIcon, CalendarClockIcon, CalendarDaysIcon, CalendarPlusIcon, Cancel01Icon,
  CheckCheckIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, CircleIcon, ClipboardListIcon, CopyIcon,
  CornerUpLeftIcon, DatabaseIcon, EyeIcon, EyeOffIcon, FilePlusIcon, FileTextIcon, FilterIcon, FlagIcon, FolderClosedIcon,
  GitForkIcon, HashIcon, HelpCircleIcon, ImagePlusIcon, InboxIcon, LanguagesIcon, LayersIcon, ListChecksIcon, Loading03Icon,
  MailIcon, MessageSquareIcon, MessageSquareTextIcon, MicIcon, NewspaperIcon, OrbitIcon, PaperclipIcon, PencilLineIcon,
  PhoneIcon, PinIcon, PinOffIcon, PlusIcon, PresentationIcon, RadioIcon, SearchIcon, SendIcon, SettingsIcon, SheetIcon,
  SmileIcon, SmilePlusIcon, TextBoldIcon, TextItalicIcon, LeftToRightListBulletIcon, Link01Icon, StarIcon, StickyNoteIcon, ThumbsUpIcon, UnfoldMoreIcon, UploadIcon, UserAddIcon,
  UserCircleIcon, UserGroupIcon, UsersIcon, VideoIcon, XIcon as HugeXIcon,
  PanelLeftCloseIcon, PanelLeftOpenIcon, Download01Icon, FullScreenIcon, FavouriteIcon, MoreHorizontalIcon, Delete02Icon, GridViewIcon, ArrowLeft01Icon, FolderAddIcon, RepeatIcon, Idea01Icon, Camera01Icon, PencilEdit02Icon, VolumeHighIcon, VolumeOffIcon, Route01Icon, PlayCircleIcon, SparklesIcon as HugeSparklesIcon,
} from '@hugeicons/core-free-icons'

/*
 * The app's icon set: Hugeicons drawings behind the component names the code already uses.
 * Each export is a plain React component (className, size, strokeWidth, fill…), so it can be rendered
 * directly or passed around as a value (menus, app lists). Stroke 2 matches the Animate UI hugeicons on the rail.
 */
export type IconProps = Omit<HugeiconsIconProps, 'icon' | 'ref'>

function make(icon: IconSvgElement, name: string) {
  const C = React.forwardRef<SVGSVGElement, IconProps>(({ strokeWidth = 2, ...props }, ref) => (
    <HugeiconsIcon ref={ref} icon={icon} strokeWidth={strokeWidth} {...props} />
  ))
  C.displayName = name
  return C
}

export const AtSign = make(AtSignIcon, 'AtSign')
export const Bell = make(BellIcon, 'Bell')
export const Bookmark = make(BookmarkIcon, 'Bookmark')
export const Bot = make(BotIcon, 'Bot')
export const CalendarClock = make(CalendarClockIcon, 'CalendarClock')
export const CalendarDays = make(CalendarDaysIcon, 'CalendarDays')
export const CalendarPlus = make(CalendarPlusIcon, 'CalendarPlus')
export const Check = make(CheckIcon, 'Check')
export const CheckCheck = make(CheckCheckIcon, 'CheckCheck')
export const ChevronDown = make(ChevronDownIcon, 'ChevronDown')
export const ChevronLeft = make(ChevronLeftIcon, 'ChevronLeft')
export const ChevronRight = make(ChevronRightIcon, 'ChevronRight')
export const ChevronsUpDown = make(UnfoldMoreIcon, 'ChevronsUpDown')
export const Circle = make(CircleIcon, 'Circle')
export const CircleHelp = make(HelpCircleIcon, 'CircleHelp')
export const CircleUserRound = make(UserCircleIcon, 'CircleUserRound')
export const ClipboardList = make(ClipboardListIcon, 'ClipboardList')
export const Copy = make(CopyIcon, 'Copy')
export const CornerUpLeft = make(CornerUpLeftIcon, 'CornerUpLeft')
export const Database = make(DatabaseIcon, 'Database')
export const Eye = make(EyeIcon, 'Eye')
export const EyeOff = make(EyeOffIcon, 'EyeOff')
export const FilePlus = make(FilePlusIcon, 'FilePlus')
export const FileText = make(FileTextIcon, 'FileText')
export const Filter = make(FilterIcon, 'Filter')
export const Flag = make(FlagIcon, 'Flag')
export const FolderClosed = make(FolderClosedIcon, 'FolderClosed')
export const GitFork = make(GitForkIcon, 'GitFork')
export const Hash = make(HashIcon, 'Hash')
export const ImagePlus = make(ImagePlusIcon, 'ImagePlus')
export const Inbox = make(InboxIcon, 'Inbox')
export const Languages = make(LanguagesIcon, 'Languages')
export const Layers = make(LayersIcon, 'Layers')
export const ListChecks = make(ListChecksIcon, 'ListChecks')
export const Loader2 = make(Loading03Icon, 'Loader2')
export const Mail = make(MailIcon, 'Mail')
export const MessageSquare = make(MessageSquareIcon, 'MessageSquare')
export const MessageSquareText = make(MessageSquareTextIcon, 'MessageSquareText')
export const Mic = make(MicIcon, 'Mic')
export const Newspaper = make(NewspaperIcon, 'Newspaper')
export const Orbit = make(OrbitIcon, 'Orbit')
// Hugeicons đặt tên ngược với hành động: bản "Close" vẽ mũi tên chỉ sang phải, bản "Open" chỉ sang trái, nên đổi chéo ở đây.
export const PanelLeftClose = make(PanelLeftOpenIcon, 'PanelLeftClose')
export const PanelLeftOpen = make(PanelLeftCloseIcon, 'PanelLeftOpen')
export const Paperclip = make(PaperclipIcon, 'Paperclip')
export const PencilLine = make(PencilLineIcon, 'PencilLine')
export const Phone = make(PhoneIcon, 'Phone')
export const Pin = make(PinIcon, 'Pin')
export const PinOff = make(PinOffIcon, 'PinOff')
export const Plus = make(PlusIcon, 'Plus')
export const Presentation = make(PresentationIcon, 'Presentation')
export const Radio = make(RadioIcon, 'Radio')
export const Search = make(SearchIcon, 'Search')
export const Send = make(SendIcon, 'Send')
export const Settings = make(SettingsIcon, 'Settings')
export const Sheet = make(SheetIcon, 'Sheet')
export const Smile = make(SmileIcon, 'Smile')
export const Bold = make(TextBoldIcon, 'Bold')
export const Italic = make(TextItalicIcon, 'Italic')
export const BulletList = make(LeftToRightListBulletIcon, 'BulletList')
export const LinkMark = make(Link01Icon, 'LinkMark')
export const SmilePlus = make(SmilePlusIcon, 'SmilePlus')
export const Star = make(StarIcon, 'Star')
export const StickyNote = make(StickyNoteIcon, 'StickyNote')
export const ThumbsUp = make(ThumbsUpIcon, 'ThumbsUp')
export const Upload = make(UploadIcon, 'Upload')
export const UserPlus = make(UserAddIcon, 'UserPlus')
export const Users = make(UsersIcon, 'Users')
export const Users2 = make(UserGroupIcon, 'Users2')
export const Video = make(VideoIcon, 'Video')
export const X = make(HugeXIcon, 'X')
export const XIcon = make(Cancel01Icon, 'XIcon')
export const Heart = make(FavouriteIcon, 'Heart')
export const MoreHorizontal = make(MoreHorizontalIcon, 'MoreHorizontal')
export const Trash = make(Delete02Icon, 'Trash')
export const Download = make(Download01Icon, 'Download')
export const FitScreen = make(FullScreenIcon, 'FitScreen')
export const LayoutGrid = make(GridViewIcon, 'LayoutGrid')
export const ArrowLeft = make(ArrowLeft01Icon, 'ArrowLeft')
export const FolderPlus = make(FolderAddIcon, 'FolderPlus')
export const Repeat = make(RepeatIcon, 'Repeat')
export const Lightbulb = make(Idea01Icon, 'Lightbulb')
export const Camera = make(Camera01Icon, 'Camera')
export const PenLine = make(PencilEdit02Icon, 'PenLine')
export const SparkleIcon = make(HugeSparklesIcon, 'SparkleIcon')
export const Volume = make(VolumeHighIcon, 'Volume')
export const VolumeOff = make(VolumeOffIcon, 'VolumeOff')
export const Route = make(Route01Icon, 'Route')
export const PlayCircle = make(PlayCircleIcon, 'PlayCircle')
